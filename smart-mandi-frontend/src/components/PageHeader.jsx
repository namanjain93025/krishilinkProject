import { ChevronRight } from "lucide-react";
import { WORKFLOW_STEPS } from "./navigation";

function PageHeader({ route, title, description, image, children }) {
    const stepIndex = WORKFLOW_STEPS.findIndex((s) => s.route === route);
    const step = WORKFLOW_STEPS[stepIndex];
    const Icon = step?.Icon;

    return (
        <section className="page-header" style={image ? { "--page-image": `url(${image})` } : undefined}>
            <div className="page-header-inner">
                <ol className="workflow-steps" aria-label="Farmer journey">
                    {WORKFLOW_STEPS.map((s, i) => (
                        <li key={s.route} className={i === stepIndex ? "is-current" : i < stepIndex ? "is-done" : ""}>
                            <a href={`#/${s.route}`} aria-current={i === stepIndex ? "step" : undefined}>
                                <span className="workflow-step-num">{i + 1}</span>
                                <span className="workflow-step-label">{s.label}</span>
                            </a>
                            {i < WORKFLOW_STEPS.length - 1 && <ChevronRight size={14} className="workflow-sep" aria-hidden="true" />}
                        </li>
                    ))}
                </ol>
                <div className="page-header-title">
                    {Icon && <span className="page-header-icon"><Icon size={24} aria-hidden="true" /></span>}
                    <div>
                        <h1>{title}</h1>
                        <p>{description}</p>
                    </div>
                </div>
                {children}
            </div>
        </section>
    );
}

export default PageHeader;
