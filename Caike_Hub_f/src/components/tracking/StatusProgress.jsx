import { statusStep } from "../../utils/format";

const stages = ["placed", "baking", "delivered"];
const stageIcons = {
  placed: "mix",
  baking: "oven",
  delivered: "party",
};

export function StatusProgress({ status }) {
  const activeStep = statusStep(status);

  return (
    <div className="status-track">
      {stages.map((stage, index) => {
        const done = index + 1 <= activeStep;
        return (
          <div key={stage} className={`status-node ${done ? "done" : ""}`}>
            <small className="status-icon">{stageIcons[stage]}</small>
            <span>{stage}</span>
          </div>
        );
      })}
    </div>
  );
}
