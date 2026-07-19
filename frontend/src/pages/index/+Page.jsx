import { useState, useRef, useEffect } from "react";
import Header from "@/components/Header";
import ScrollHijack from "@/components/index/ScrollHijack";
import { HugeiconsIcon } from '@hugeicons/react';
import { MoleculesIcon, MoneyBag02Icon, Alert02Icon, Time02Icon, FloppyDiskIcon, TradeDownIcon } from '@hugeicons/core-free-icons';
import { motion, AnimatePresence } from 'framer-motion';
import { useScroll, useTransform } from "framer-motion";
import "@/index.css";

const generateRandomDot = () => ({
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 12 + 4,
  opacity: Math.random() * 0.05,
});

const generateDots = () => Array.from({ length: 40 }).map(generateRandomDot);

function Page({ pageProps }) {
  const [problem, setProblem] = useState("Very Expensive");

  const headerText = "Your Workspace for Discovery.".split(' ');

  const wordVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: (index) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: index * 0.15,
        duration: 0.2,
        ease: 'easeOut',
      },
    }),
  };

  const totalTextDuration = headerText.length * 0.15 + 0.3;
  const barHeights = [15, 17, 20, 24, 29, 37, 45, 55, 70];
  const barColors = ["bg-[rgba(0,154,237,0.3)]", "bg-[rgba(0,171,222,0.3)]", "bg-[rgba(0,190,207,0.3)]", "bg-[rgba(0,213,187,0.3)]", "bg-[rgba(0,235,168,0.3)]", "bg-[rgba(0,213,187,0.3)]", "bg-[rgba(0,190,207,0.3)]", "bg-[rgba(0,171,222,0.3)]", "bg-[rgba(0,154,237,0.3)]"];
  const barPrices = ["72.0", "78.7", "86.0", "94.0", "102.8", "112.3", "122.8", "134.2", "146.7", "160.3"];

  const problemList = [
    { icon: MoneyBag02Icon, text: "Very Expensive" },
    { icon: Alert02Icon, text: "High Failure Rates" },
    { icon: Time02Icon, text: "Time Consuming" },
    { icon: FloppyDiskIcon, text: "Traditional" },
    { icon: TradeDownIcon, text: "Eroom's Law" }
  ];

  const problemColors = ["bg-[#009aed]", "bg-[#00BECE]", "bg-[#00eba8]", "bg-[#00BECE]", "bg-[#009aed]"];

  const [dots, setDots] = useState(generateDots());

  useEffect(() => {
    const newDots = generateDots();
    setDots((prevDots) => {
      return prevDots.map((dot, index) => ({
        ...dot,
        x: newDots[index].x,
        y: newDots[index].y,
      }));
    });
  }, [problem]);

  const sectionContent = [
    { title: "Discovery", description: "Finding novel compounds and targets through our platform." },
    { title: "Research", description: "Collaborative research with real-time data sharing." },
    { title: "Analysis", description: "Advanced analytics and predictive modeling to identify promising candidates." },
    { title: "Validation", description: "Efficient validation protocols to confirm efficacy and safety." },
    { title: "Results", description: "Accelerated path from discovery to market-ready solutions." }
  ];

  // Scroll Hijacking Logic (Refactored)
  const scrollContainerRef = useRef(null);
  const [active, setActive] = useState(0);

  const triggerRef = useRef(null);
  const [hijackStarted, setHijackStarted] = useState(false);

  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: scrollRef });
  const total = sectionContent.length;

  const [isHijacking, setIsHijacking] = useState(true);

  const sectionCount = sectionContent.length;
  const panelHeight = typeof window !== 'undefined' ? window.innerHeight : 0;
  const hijackHeight = panelHeight * sectionCount;

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !triggerRef.current) return;

    const onScroll = () => {
      const triggerTop = triggerRef.current.getBoundingClientRect().top;
      const scrollY = window.scrollY;

      const triggerOffset = triggerRef.current.offsetTop;

      // Avoid hijacking on first load
      if (triggerTop <= 0 && !hijackStarted && scrollY > triggerOffset - 10) {
        setHijackStarted(true);
      }

      if (hijackStarted) {
        const relativeScroll = Math.max(0, Math.min(scrollY - triggerOffset, hijackHeight - panelHeight));
        const newIndex = Math.floor(relativeScroll / panelHeight);
        setActive(newIndex);
        container.style.transform = `translateY(-${relativeScroll}px)`;
      }
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [panelHeight, hijackHeight, hijackStarted]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.height = `${hijackHeight}px`;
    }
  }, [hijackHeight]);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      const currentIndex = Math.min(total - 1, Math.floor(latest * total));
      setActive(currentIndex);

      if (latest >= 0.99) {
        setIsHijacking(false);
      } else {
        setIsHijacking(true);
      }
    });

    return () => unsubscribe();
  }, [scrollYProgress, total]);

  const [tooSmall, setTooSmall] = useState(false);

  useEffect(() => {
    const checkWidth = () => {
      setTooSmall(window.innerWidth < 1024); // Tailwind's `sm` breakpoint
    };

    checkWidth(); // Initial check
    window.addEventListener("resize", checkWidth);

    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  useEffect(() => {
    if (tooSmall) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [tooSmall]);

  return (
    <div className="w-full flex flex-col items-center">

      {tooSmall && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm text-center">
            <h2 className="text-xl font-semibold mb-2">Screen Too Small</h2>
            <p className="text-gray-600">This experience is not available on small screens. Please use a larger device.</p>
          </div>
        </div>
      )}

      <Header />
      <div className="w-[95%] max-w-[1000px] z-10 mt-14 justify-start flex flex-col">
        {/* Animated Gray Pill */}
        <motion.p
          className="w-fit px-4 py-1 bg-gray-50 rounded-full text-sm text-gray-700"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: totalTextDuration + 1.2, duration: 0.3, ease: 'easeOut' }}
        >
          Introducing Molrat: A beta version
        </motion.p>

        <h1 className="w-full text-left text-[52px] text-gray-800 font-semibold z-10">
          <AnimatePresence>
            {headerText.map((word, index) => (
              <motion.span
                key={index}
                className={`inline-block ${word === 'Discovery.' ? 'animate-gradient' : ''}`}
                variants={wordVariants}
                initial="hidden"
                animate="visible"
                custom={index}
              >
                {word}&nbsp;
              </motion.span>
            ))}
          </AnimatePresence>
        </h1>

        <motion.h2
          className="text-lg text-gray-500 w-full max-w-[500px] font-semibold mt-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: totalTextDuration, duration: 0.3, ease: 'easeOut' }}
        >
          Open Source Chemistry: A novel way to discover, collaborate, and innovate.
        </motion.h2>

        <motion.div
          className="flex flex-row w-full items-center mt-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: totalTextDuration + 0.1, duration: 0.3, ease: 'easeOut' }}
        >
          <motion.div
            className="flex px-4 py-2"
            initial={{ rotate: 180 }}
            animate={{ rotate: 0 }}
            transition={{ delay: totalTextDuration + 0.6, duration: 0.5, ease: "easeOut" }}
          >
            <HugeiconsIcon size={28} icon={MoleculesIcon} color="gray" />
          </motion.div>
          <h2 className="w-full text-left text-gray-600 text-lg z-10 pl-4 border-l border-l-gray-300">
            No more waiting for breakthroughs. <span className="font-semibold">Make them happen now.</span>
          </h2>
        </motion.div>

        <motion.a
          href="/home"
          onClick={(event) => { event.preventDefault(); window.location.assign('/home'); }}
          className="mt-4 px-4 py-1 border border-gray-300 text-gray-400 bg-gray-100 font-semibold w-fit rounded-full z-10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: totalTextDuration + 1.5, duration: 0.3, ease: 'easeOut' }}
        >
          Get Started <i className="fa-solid fa-arrow-right ml-1"></i>
        </motion.a>

        {/* Animated Rising Bars */}
        <div className="flex flex-row w-full max-w-[900px] h-60 items-end mx-auto gap-1 mt-4">
          {barHeights.map((height, index) => (
            <motion.div
              key={index}
              className={`flex-1 ${barColors[index % barColors.length]} rounded-t relative z-10`}
              initial={{ height: 0 }}
              animate={{ height: `calc(${height} * 0.25rem)` }}
              transition={{
                delay: totalTextDuration + 2.5 + index * 0.2,
                duration: 0.2,
                ease: "easeOut",
              }}
            >
              <motion.span
                className="absolute left-1/2 -translate-x-1/2 -top-6 text-sm text-black whitespace-nowrap text-gray-400"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  delay: totalTextDuration + 2.5 + index * 0.2 + 0.1,
                  duration: 0.2,
                  ease: "easeOut",
                }}
              >
                $ {barPrices[index]}B
              </motion.span>
              <motion.div
                className={`w-full h-2 rounded-t ${barColors[index % barColors.length]}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  delay: totalTextDuration + 2.5 + index * 0.2 + 0.1,
                  duration: 0.2,
                  ease: "easeOut",
                }}
              ></motion.div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="w-full h-[4px] bg-gray-200 mx-auto rounded-full"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ delay: totalTextDuration + 1.8, duration: 0.4, ease: 'easeOut' }}
        ></motion.div>

        <motion.p
          className="text-sm w-full text-center text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            delay: totalTextDuration + 2.5 + (8 * 0.2) + 0.2 + 0.3,
            duration: 0.2,
            ease: "easeOut"
          }}
        >
          Drug Discovery Market Size Predictions 2025-2033 (
          <a
            target="_blank"
            className="underline"
            href="https://finance.yahoo.com/news/drug-discovery-market-size-rise-145000546.html?guccounter=1&guce_referrer=aHR0cHM6Ly93d3cuZ29vZ2xlLmNvbS8&guce_referrer_sig=AQAAALARJSQ8xiGlByfSBl6UDhSTHsCb0YIgCLGu7osOOY4i0VtWUaCKnOWEwGh94OvbphfDTdZXnGst-EL4d6IbLlGXDRKiGtgM4ZOak_vHLxtxh06fVK9oon6qfRocpFXOlGTPqltTPd6tcm9VEXc_0OdYCqKWqN1m3m0k_Hz9eVPC"
          >
            Yahoo Finance
          </a>
          )
        </motion.p>

        <motion.h1
          className="text-3xl text-gray-700 w-full max-w-[500px] font-semibold mt-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: totalTextDuration + 0.5, duration: 0.3, ease: 'easeOut' }}
        >
          The Problem
        </motion.h1>
        <motion.h1
          className="text-lg text-gray-500 w-full max-w-[500px] font-semibold mt-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: totalTextDuration + 0.5 + 0.1, duration: 0.3, ease: 'easeOut' }}
        >
          Traditional drug discovery is broken. It is costly, inefficient, and painfully slow.
        </motion.h1>
        <div className="flex flex-row mt-4 gap-2">
          <div className="flex flex-col gap-2">
            {problemList.map((item, index) => (
              <motion.div
                key={index}
                className={`flex flex-row items-center rounded border border-gray-300 w-[300px] opacity-0 ${problem === item.text ? "cursor-default" : "hover:bg-gray-50 transition cursor-pointer"}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  delay: totalTextDuration + 2.5 + index * 0.3,
                  duration: 0.4,
                  ease: "easeOut"
                }}
                onClick={() => setProblem(item.text)}
              >
                <div className={`w-[6px] h-full transition-all opacity-80 ${problem === item.text ? problemColors[index] : ""}`}></div>
                <div className="flex justify-center items-center mx-4 py-3">
                  <HugeiconsIcon size={28} icon={item.icon} color="gray" />
                </div>
                <h1 className="text-lg text-gray-500 font-semibold py-3">{item.text}</h1>
              </motion.div>
            ))}
          </div>
          <motion.div
            className="flex flex-grow border border-gray-200 rounded bg-gray-50 relative overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: totalTextDuration + 4.2, duration: 0.3, ease: "easeOut" }}
          >
            <motion.div
              className="flex flex-grow rounded bg-gray-50 relative overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: totalTextDuration + 4, duration: 0.3, ease: "easeOut" }}
            >
              {problem === "Very Expensive" && (
                <div className="flex flex-col p-6 gap-4">
                  <h1 className="text-xl font-semibold text-gray-700 z-10">
                    Drug discovery is projected to reach $160.31B by 2034.
                  </h1>
                  <p className="text-lg text-gray-700 z-10 mt-2">
                    That's more than double today's cost, growing at a 9.3% CAGR. Even just high-throughput screening, a key step in early research, is set to hit $49.8B by 2032.
                  </p>
                  <p className="text-lg text-gray-700 z-10">
                    The problem isn't just growth. Drug discovery is becoming incredibly expensive. But what if cutting-edge research didn't come with a billion-dollar price tag?
                  </p>
                  <div className="flex flex-row mt-auto">
                    <h1 className="text-gray-500">
                      Sources:{" "}
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                        href="https://finance.yahoo.com/news/drug-discovery-market-size-rise-145000546.html?guccounter=1&guce_referrer=aHR0cHM6Ly93d3cuZ29vZ2xlLmNvbS8&guce_referrer_sig=AQAAALARJSQ8xiGlByfSBl6UDhSTHsCb0YIgCLGu7osOOY4i0VtWUaCKnOWEwGh94OvbphfDTdZXnGst-EL4d6IbLlGXDRKiGtgM4ZOak_vHLxtxh06fVK9oon6qfRocpFXOlGTPqltTPd6tcm9VEXc_0OdYCqKWqN1m3m0k_Hz9eVPC"
                      >
                        Yahoo Finance
                      </a>
                      ,{" "}
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline ml-2"
                        href="https://www.gminsights.com/industry-analysis/high-throughput-screening-market"
                      >
                        Global Market Insights
                      </a>
                    </h1>
                  </div>
                </div>
              )}

              {problem === "High Failure Rates" && (
                <div className="flex flex-col p-6 gap-4">
                  <h1 className="text-xl font-semibold text-gray-700 z-10">
                    Most drug candidates don't make it.
                  </h1>
                  <p className="text-lg text-gray-700 z-10 mt-2">
                    The current discovery process is flawed. Typically, less than 1% of compounds screened during high-throughput screening are viable hits.
                  </p>
                  <p className="text-lg text-gray-700 z-10">
                    Even if a drug makes it to clinical trials, there's still only a 9% chance of progressing from Phase 1 to FDA approval.
                  </p>
                  <div className="flex flex-row mt-auto">
                    <h1 className="text-gray-500">
                      Sources:{" "}
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                        href="https://archive.bio.org/media/press-release/new-study-shows-rate-drug-approvals-lower-previously-reported"
                      >
                        Bio
                      </a>
                      ,
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline ml-2"
                        href="https://www.researchgate.net/figure/Hit-Rate-Analysis-of-the-Pilot-High-Throughput-Screening-HTS_tbl1_10676295"
                      >ResearchGate</a>
                    </h1>
                  </div>
                </div>
              )}

              {problem === "Time Consuming" && (
                <div className="flex flex-col p-6 gap-4">
                  <h1 className="text-xl font-semibold text-gray-700 z-10">
                    The process is incredibly time consuming.
                  </h1>
                  <p className="text-lg text-gray-700 z-10 mt-2">
                    High-throughput screening itself can take weeks or even months to process and analyze.
                  </p>
                  <p className="text-lg text-gray-700 z-10">
                    Once hits are identified, further validation, optimization, and preclinical testing add additional time to the overall timeline.
                  </p>
                  <div className="flex flex-row mt-auto">
                    <h1 className="text-gray-500">
                      Sources:{" "}
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                        href="https://www.ddw-online.com/tracking-hts-assay-development-time-opportunity-for-improving-drug-discovery-1157-201008/"
                      >
                        DDW
                      </a>
                    </h1>
                  </div>
                </div>
              )}

              {problem === "Traditional" && (
                <div className="flex flex-col p-6 gap-4">
                  <h1 className="text-xl font-semibold text-gray-700 z-10">
                    Current methods are outdated.
                  </h1>
                  <p className="text-lg text-gray-700 z-10 mt-2">
                    The traditional drug discovery process relies heavily on outdated methods that are slow, expensive, and inefficient.
                  </p>
                  <p className="text-lg text-gray-700 z-10">
                    High-throughput screening and other early-stage experiments are often carried out manually, resulting in a time-consuming process that can take years before any promising candidate emerges.
                  </p>
                  <div className="flex flex-row mt-auto">
                    <h1 className="text-gray-500">
                      Sources:{" "}
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                        href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2953249/"
                      >
                        PubMed
                      </a>
                    </h1>
                  </div>
                </div>
              )}

              {problem === "Eroom's Law" && (
                <div className="flex flex-col p-6 gap-4">
                  <h1 className="text-xl font-semibold text-gray-700 z-10">
                    What is Eroom's Law?
                  </h1>
                  <p className="text-lg text-gray-700 z-10 mt-2">
                    Eroom's Law refers to the observation that drug discovery has been becoming increasingly slower and more costly over time, a trend popularized by Dr. Jack Scannell in the 1980s.
                  </p>
                  <p className="text-lg text-gray-700 z-10">
                    Despite significant technological advances since then, this pattern continues to persist.
                  </p>
                  <div className="flex flex-row mt-auto">
                    <h1 className="text-gray-500">
                      Sources:{" "}
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                        href="https://en.wikipedia.org/wiki/Eroom%27s_law#:~:text=Eroom's%20law%20is%20the%20observation,first%20observed%20in%20the%201980s."
                      >
                        Wikipedia
                      </a>
                    </h1>
                  </div>
                </div>
              )}

              {dots.map((dot, index) => (
                <motion.div
                  key={index}
                  className="absolute"
                  style={{
                    top: `${dot.y}%`,
                    left: `${dot.x}%`,
                    width: `${dot.size}px`,
                    height: `${dot.size}px`,
                    borderRadius: "50%",
                    backgroundColor: "black",
                    opacity: dot.opacity,
                  }}
                  animate={{
                    top: `${dot.y}%`,
                    left: `${dot.x}%`,
                    transition: { duration: 0.5, ease: "easeOut" },
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </div>
        <div className="relative w-full mt-4" ref={scrollRef}>
          {/* Sticky Header */}
          <div className="sticky top-0 z-20 bg-white">
            <motion.div
              ref={triggerRef}
              className="w-full h-[4px] bg-gray-200 mx-auto rounded-full mt-4"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ delay: totalTextDuration + 1.8, duration: 0.4 }}
            />
            <motion.h1
              className="text-3xl text-gray-700 font-semibold mt-8 pb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: totalTextDuration + 0.5, duration: 0.3 }}
            >
              Where We Come In
            </motion.h1>
          </div>
          <ScrollHijack />
        </div>
      </div>
    </div>
  );
}

export default Page;
