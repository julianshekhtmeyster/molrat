import { useRef, useEffect, useState } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    PencilEdit01Icon,
    CreditCardPosIcon,
    Calendar03Icon
} from "@hugeicons/core-free-icons";

function ScrollHijack() {
    const ref = useRef(null);
    const panelRefs = useRef([]);
    const [panelHeights, setPanelHeights] = useState([]);

    useEffect(() => {
        const measureHeights = () => {
            const heights = panelRefs.current.map((el) => el?.offsetHeight || 0);
            setPanelHeights(heights);
        };

        measureHeights();

        window.addEventListener("resize", measureHeights);

        return () => {
            window.removeEventListener("resize", measureHeights);
        };
    }, []);

    const totalHeight = panelHeights.reduce((a, b) => a + b, 0);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });

    const y = useTransform(
        scrollYProgress,
        [0, 1],
        [0, -totalHeight + (panelHeights[0] || 0)]
    );

    const panels = [
        <div className="text-center flex flex-col px-10 py-8 border border-gray-200 rounded-xl w-full max-w-[800px]">
            <div className="flex flex-row items-center w-full gap-2">
                <HugeiconsIcon size={34} icon={PencilEdit01Icon} color="black" />
                <h1 className="text-4xl font-semibold text-gray-800 text-left">
                    The Workspace (Beta)
                </h1>
            </div>
            <p className="text-lg text-gray-600 text-left mt-4">
                We provide a set of tools that help make drug discovery faster, easier
                to use, and more organized. These are some examples of tools currently
                available in the workspace:
            </p>
            <h1 className="mt-4 text-left text-gray-800 text-2xl font-semibold">
                Generation:
            </h1>
            <ul className="list-disc ml-5 pl-5 flex flex-col gap-2 mt-4 text-left text-gray-800">
                <li>
                    <span className="font-semibold">Generative Models:</span> A
                    collection of models (such as VAEs) trained on various datasets.
                </li>
            </ul>
            <h1 className="mt-4 text-left text-gray-800 text-2xl font-semibold">
                Evaluation:
            </h1>
            <ul className="list-disc ml-5 pl-5 flex flex-col gap-2 mt-4 text-left text-gray-800">
                <li>
                    <span className="font-semibold">ADME Predictions:</span> Deep
                    learning models trained on ADME properties.
                </li>
                <li>
                    <span className="font-semibold">Tox Predictions:</span> Deep learning
                    models trained on toxicity properties.
                </li>
                <li>
                    <span className="font-semibold">Docking:</span> Local Vina docking
                    against the bundled protein structures.
                </li>
            </ul>
            <p className="text-sm text-gray-600 text-left mt-4">
                Projects are saved locally in the application folder.
            </p>
        </div>,

        <div className="text-center flex flex-col px-10 py-8 border border-gray-200 rounded-xl w-full max-w-[800px]">
            <div className="flex flex-row items-center w-full gap-2">
                <HugeiconsIcon size={34} icon={CreditCardPosIcon} color="black" />
                <h1 className="text-4xl font-semibold text-gray-800 text-left">
                    The Cost
                </h1>
            </div>
            <p className="text-lg text-gray-600 text-left mt-4">
                In silico methods reduce the cost of high-throughput screening by
                prioritizing promising candidates early. This saves money and accelerates
                discovery.
            </p>
            <h1 className="mt-4 text-left text-gray-800 text-2xl font-semibold">
                Local by default
            </h1>
            <ul className="list-disc ml-5 pl-5 flex flex-col gap-2 mt-2 text-left text-gray-800">
                <li>
                    No account, hosted database, or API key is required.
                </li>
            </ul>
        </div>,

        <div className="text-center flex flex-col px-10 py-8 border border-gray-200 rounded-xl w-full max-w-[800px]">
            <div className="flex flex-row items-center w-full gap-2">
                <HugeiconsIcon size={34} icon={Calendar03Icon} color="black" />
                <h1 className="text-4xl font-semibold text-gray-800 text-left">
                    Project scope
                </h1>
            </div>
            <p className="text-lg text-gray-600 text-left mt-4">
                This version is designed as a local, cloneable research workspace.
            </p>
            <h1 className="mt-4 text-left text-gray-800 text-2xl font-semibold">
                Included
            </h1>
            <ul className="list-disc ml-5 pl-5 flex flex-col gap-2 mt-2 text-left text-gray-800">
                <li>
                    <span className="font-semibold">Local projects and model checkpoints</span>
                </li>
            </ul>
        </div>,
    ];

    return (
        <motion.section
            ref={ref}
            className="relative bg-white text-black overflow-hidden"
            style={{ height: totalHeight || "auto" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 4, duration: 1 }} // fades in after 0.5s over 1s
        >
            <div className="sticky top-0 w-full">
                <motion.div style={{ y }} className="w-full">
                    {panels.map((panel, index) => (
                        <div
                            key={index}
                            ref={(el) => (panelRefs.current[index] = el)}
                            className="w-full flex items-center justify-center absolute top-0 left-0 py-8"
                            style={{
                                transform: `translateY(${panelHeights
                                    .slice(0, index)
                                    .reduce((a, b) => a + b, 0) || 0
                                    }px`,
                            }}
                        >
                            {panel}
                        </div>
                    ))}
                </motion.div>
            </div>
        </motion.section>
    );
}

export default ScrollHijack;
