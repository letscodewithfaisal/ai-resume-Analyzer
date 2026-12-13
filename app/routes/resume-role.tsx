
import { Link, useParams } from "react-router";
import Navbar from "../components/Navbar";

const roleData: Record<
    string,
    {
        title: string;
        description: string;
        skills: string[];
        sections: string[];
        tips: string[];
    }
> = {
    "frontend-developer": {
        title: "Frontend Developer",
        description:
            "Build a resume that highlights your frontend development skills, responsive interfaces, and user-focused projects.",
        skills: ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Tailwind CSS"],
        sections: ["Frontend projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Showcase responsive websites and interactive interfaces.",
            "Mention frameworks, libraries, and development tools.",
            "Include GitHub repositories and live project links.",
        ],
    },
    "backend-developer": {
        title: "Backend Developer",
        description:
            "Highlight your server-side development, API design, database knowledge, and application architecture.",
        skills: ["Node.js", "Express.js", "Python", "SQL", "MongoDB", "REST APIs"],
        sections: ["Backend projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Explain the APIs and backend systems you developed.",
            "Mention database design and authentication experience.",
            "Highlight scalability, security, and performance improvements.",
        ],
    },
    "full-stack-developer": {
        title: "Full Stack Developer",
        description:
            "Present your ability to build complete applications across frontend and backend technologies.",
        skills: ["React", "Node.js", "Express.js", "TypeScript", "PostgreSQL", "REST APIs"],
        sections: ["Full-stack projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Show projects that demonstrate both frontend and backend skills.",
            "Explain how your frontend communicates with backend APIs.",
            "Mention deployment and database experience.",
        ],
    },
    "react-developer": {
        title: "React Developer",
        description:
            "Create a focused resume highlighting your React knowledge and modern frontend application development.",
        skills: ["React", "JavaScript", "TypeScript", "React Router", "Hooks", "Tailwind CSS"],
        sections: ["React projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Highlight projects using reusable React components.",
            "Mention hooks, state management, and routing.",
            "Include deployed applications and source code.",
        ],
    },
    "java-developer": {
        title: "Java Developer",
        description:
            "Showcase your Java programming, object-oriented design, and application development experience.",
        skills: ["Java", "OOP", "Spring Boot", "SQL", "Hibernate", "REST APIs"],
        sections: ["Java projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Highlight object-oriented programming concepts.",
            "Mention Java frameworks and database experience.",
            "Describe the functionality of your Java projects.",
        ],
    },
    "python-developer": {
        title: "Python Developer",
        description:
            "Highlight your Python programming, automation, backend development, and problem-solving abilities.",
        skills: ["Python", "Django", "Flask", "SQL", "REST APIs", "Git"],
        sections: ["Python projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Showcase practical Python applications.",
            "Mention frameworks, libraries, and automation tools.",
            "Explain the problems your projects solve.",
        ],
    },
    "data-analyst": {
        title: "Data Analyst",
        description:
            "Build a resume that demonstrates your ability to analyze data and communicate meaningful insights.",
        skills: ["SQL", "Python", "Excel", "Power BI", "Tableau", "Statistics"],
        sections: ["Data projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Include dashboards and data visualization projects.",
            "Mention SQL queries and data cleaning experience.",
            "Use measurable outcomes when describing your analysis.",
        ],
    },
    "ui-ux-designer": {
        title: "UI/UX Designer",
        description:
            "Showcase your design process, user research, wireframing, and ability to create intuitive interfaces.",
        skills: ["Figma", "Wireframing", "Prototyping", "User Research", "UI Design", "Design Systems"],
        sections: ["Design portfolio", "Design skills", "Work experience", "Education"],
        tips: [
            "Include a portfolio with real design case studies.",
            "Explain your design decisions and user research.",
            "Show how your designs improve usability.",
        ],
    },
    "devops-engineer": {
        title: "DevOps Engineer",
        description:
            "Highlight your cloud infrastructure, automation, deployment, and development operations experience.",
        skills: ["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Git"],
        sections: ["Infrastructure projects", "Technical skills", "Work experience", "Education"],
        tips: [
            "Mention deployment pipelines and automation.",
            "Highlight cloud platforms and containerization.",
            "Describe infrastructure and reliability improvements.",
        ],
    },
};

const ResumeRole = () => {
    const { role } = useParams();

    const currentRole = role ? roleData[role] : undefined;

    if (!currentRole) {
        return (
            <>
                <Navbar />
                <main className="min-h-screen px-5 py-20 text-center">
                    <h1 className="text-3xl font-bold">
                        Role not found
                    </h1>
                    <p className="mt-3 text-(--muted)">
                        We couldn't find the resume guide you're looking for.
                    </p>
                    <Link to="/" className="primary-button mt-6 inline-flex">
                        Back to HammerCV
                    </Link>
                </main>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="min-h-screen w-full px-4 py-12 sm:px-8 lg:px-12">
                <div className="mx-auto w-full max-w-6xl">
                    <Link
                        to="/#resume-roles"
                        className="text-sm font-medium text-(--primary) hover:underline"
                    >
                        ← Back to all roles
                    </Link>

                    <section className="mt-8 rounded-3xl border border-(--border) bg-(--surface) p-6 shadow-sm sm:p-10">
                        <span className="inline-flex rounded-full bg-(--primary-soft) px-4 py-2 text-sm font-semibold text-(--primary)">
                            HammerCV Resume Guide
                        </span>

                        <h1 className="mt-5 text-3xl font-bold text-(--foreground) sm:text-5xl">
                            {currentRole.title} Resume
                        </h1>

                        <p className="mt-5 max-w-3xl text-base leading-8 text-(--muted) sm:text-lg">
                            {currentRole.description}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/upload" className="primary-button">
                                Analyze My Resume
                            </Link>
                            <Link
                                to="/make-resume"
                                className="rounded-xl border border-(--border) px-5 py-3 font-semibold text-(--foreground) transition hover:bg-(--surface-hover)"
                            >
                                Create a Resume
                            </Link>
                        </div>
                    </section>

                    <section className="mt-10 grid gap-8 md:grid-cols-2">
                        <div className="rounded-2xl border border-(--border) bg-(--surface) p-6">
                            <h2 className="text-xl font-bold text-(--foreground)">
                                Recommended Skills
                            </h2>
                            <p className="mt-2 text-sm text-(--muted)">
                                Include relevant skills that you genuinely know.
                            </p>

                            <div className="mt-5 flex flex-wrap gap-2">
                                {currentRole.skills.map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-lg border border-(--border)bg-(--surface-secondary) px-3 py-2 text-sm font-medium text-(--foreground)"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-(--border) bg-(--surface) p-6">
                            <h2 className="text-xl font-bold text-(--foreground)">
                                Important Resume Sections
                            </h2>

                            <ul className="mt-5 space-y-4">
                                {currentRole.sections.map((section) => (
                                    <li
                                        key={section}
                                        className="flex items-center gap-3 text-(--foreground)"
                                    >
                                        <span className="text-(--primary)">✓</span>
                                        {section}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    <section className="mt-8 rounded-2xl border border-(--border) bg-(--surface) p-6 sm:p-8">
                        <h2 className="text-2xl font-bold text-(--foreground)">
                            Tips for Your {currentRole.title} Resume
                        </h2>

                        <div className="mt-6 grid gap-4 md:grid-cols-3">
                            {currentRole.tips.map((tip, index) => (
                                <div
                                    key={tip}
                                    className="rounded-xl bg-(--surface-secondary) p-5"
                                >
                                    <span className="text-sm font-bold text-(--primary)">
                                        TIP 0{index + 1}
                                    </span>
                                    <p className="mt-3 leading-7 text-(--foreground)">
                                        {tip}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
};

export default ResumeRole;
