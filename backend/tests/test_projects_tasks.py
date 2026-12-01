P = "/api/v1/projects"


def mkproject(client, u):
    return client.post(P, json={"name": "P", "description": "d"}, headers=u["h"]).json()["data"]["id"]


def test_project_crud_and_pagination(client, make_user):
    u = make_user("owner")
    pid = mkproject(client, u)
    for _ in range(2): mkproject(client, u)
    r = client.get(f"{P}?limit=2", headers=u["h"]).json()
    assert len(r["data"]) == 2 and r["meta"]["total"] == 3
    assert client.get(f"{P}?limit=1000", headers=u["h"]).status_code == 422
    assert client.patch(f"{P}/{pid}", json={"name": "N"}, headers=u["h"]).json()["data"]["name"] == "N"
    assert client.patch(f"{P}/{pid}", json={"owner_id": pid}, headers=u["h"]).status_code == 422
    assert client.delete(f"{P}/{pid}", headers=u["h"]).status_code == 204
    assert client.get(f"{P}/{pid}", headers=u["h"]).status_code == 404


def test_project_pbac(client, make_user, add_member):
    o, m, x = make_user("o"), make_user("m"), make_user("x")
    pid = mkproject(client, o)
    assert client.get(f"{P}/{pid}", headers=x["h"]).status_code == 404  # non-member
    add_member(pid, m["id"])
    assert client.get(f"{P}/{pid}", headers=m["h"]).status_code == 200
    assert client.patch(f"{P}/{pid}", json={"name": "z"}, headers=m["h"]).status_code == 403
    assert client.delete(f"{P}/{pid}", headers=m["h"]).status_code == 403
    assert client.get(P, headers=x["h"]).json()["meta"]["total"] == 0


def test_task_lifecycle_and_pbac(client, make_user, add_member):
    o, m, x = make_user("o"), make_user("m"), make_user("x")
    pid = mkproject(client, o); add_member(pid, m["id"])
    assert client.post(f"{P}/{pid}/tasks", json={"title": "t"}, headers=x["h"]).status_code == 404
    assert client.post(f"{P}/{pid}/tasks", json={"title": "t", "assignee_id": x["id"]}, headers=o["h"]).status_code == 422
    t = client.post(f"{P}/{pid}/tasks", json={"title": "t"}, headers=m["h"]).json()["data"]
    tid = t["id"]
    assert client.get(f"{P}/{pid}/tasks", headers=o["h"]).json()["meta"]["total"] == 1
    assert client.get(f"/api/v1/tasks/{tid}", headers=x["h"]).status_code == 404
    # owner is neither creator nor assignee -> cannot update
    assert client.patch(f"/api/v1/tasks/{tid}", json={"title": "n"}, headers=o["h"]).status_code == 403
    assert client.patch(f"/api/v1/tasks/{tid}", json={"title": "n"}, headers=m["h"]).status_code == 200
    # completion needs assignee, description and due date
    assert client.patch(f"/api/v1/tasks/{tid}", json={"status": "COMPLETED"}, headers=m["h"]).status_code == 403
    full = {"status": "COMPLETED", "assignee_id": m["id"], "description": "done", "due_date": "2030-01-01"}
    assert client.patch(f"/api/v1/tasks/{tid}", json=full, headers=m["h"]).json()["data"]["status"] == "COMPLETED"
    # delete: owner only, and only while TODO
    assert client.delete(f"/api/v1/tasks/{tid}", headers=o["h"]).status_code == 403
    t2 = client.post(f"{P}/{pid}/tasks", json={"title": "t2"}, headers=m["h"]).json()["data"]["id"]
    assert client.delete(f"/api/v1/tasks/{t2}", headers=m["h"]).status_code == 403
    assert client.delete(f"/api/v1/tasks/{t2}", headers=o["h"]).status_code == 204


def test_assignment_email(client, make_user, add_member, monkeypatch):
    sent = []
    monkeypatch.setattr("app.main.send_assignment", lambda *a: sent.append(a))
    o, m = make_user("o"), make_user("m")
    pid = mkproject(client, o); add_member(pid, m["id"])
    client.post(f"{P}/{pid}/tasks", json={"title": "t", "assignee_id": m["id"]}, headers=o["h"])
    client.post(f"{P}/{pid}/tasks", json={"title": "self", "assignee_id": o["id"]}, headers=o["h"])
    assert sent == [("m@example.com", "t", "P")]
