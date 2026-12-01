from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import yaml

MANDATORY = {"project.view", "project.update", "project.delete", "task.create", "task.update", "task.delete", "task.complete"}
PREDICATES = {"authenticated", "is_project_member", "is_project_owner", "is_task_creator", "is_task_assignee", "task_is_todo", "candidate_has_valid_assignee", "candidate_has_required_fields"}

@dataclass(frozen=True)
class Facts:
    authenticated: bool; is_project_member: bool; is_project_owner: bool
    is_task_creator: bool = False; is_task_assignee: bool = False; task_is_todo: bool = False
    candidate_has_valid_assignee: bool = False; candidate_has_required_fields: bool = False

class PolicyEngine:
    def __init__(self) -> None:
        data = yaml.safe_load((Path(__file__).parent / "policies.yaml").read_text())
        if set(data.keys()) != {"version", "policies"} or not MANDATORY <= set(data["policies"]):
            raise RuntimeError("Invalid policy configuration")
        self.policies = data["policies"]
        self._validate()
    def _validate(self) -> None:
        def check(node: object, depth: int = 0) -> None:
            if depth > 8: raise RuntimeError("Policy expression too deep")
            if isinstance(node, str):
                if node not in PREDICATES: raise RuntimeError("Unknown policy predicate")
            elif isinstance(node, dict) and set(node) <= {"all", "any"} and len(node) == 1:
                values = next(iter(node.values()))
                if not isinstance(values, list) or not values: raise RuntimeError("Empty policy group")
                for value in values: check(value, depth + 1)
            else: raise RuntimeError("Invalid policy expression")
        for policy in self.policies.values(): check(policy)
    def can(self, action: str, facts: Facts) -> bool:
        def evaluate(node: object) -> bool:
            if isinstance(node, str): return bool(getattr(facts, node, False))
            key, values = next(iter(node.items()))
            return all(evaluate(x) for x in values) if key == "all" else any(evaluate(x) for x in values)
        return action in self.policies and evaluate(self.policies[action])

policy_engine = PolicyEngine()
