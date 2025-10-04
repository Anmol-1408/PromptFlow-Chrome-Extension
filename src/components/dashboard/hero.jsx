import React, { useState } from 'react';
import { motion } from 'framer-motion';
import HeroImg from '../../assets/Hero.webp'
import {
    ArrowRight,
    Bot,
    Workflow,
    Play,
    Wand2,
    Cpu,
    Network,
    Settings
} from 'lucide-react';

const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
};

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.1
        }
    }
};

const floatingAnimation = {
    animate: {
        y: [-10, 10, -10],
        transition: {
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
        }
    }
};

export default function Hero() {
    const [showModal, setShowModal] = useState(false);
    const [isPopupContext, setIsPopupContext] = useState(false);

    // Detect if we're in popup context
    React.useEffect(() => {
        const checkContext = () => {
            // Increased width threshold from 400 to 600 for larger popup
            const isSmall = window.innerWidth <= 600 && window.innerHeight <= 700;
            setIsPopupContext(isSmall);
        };

        checkContext();
        window.addEventListener('resize', checkContext);
        return () => window.removeEventListener('resize', checkContext);
    }, []);

    const handleGetStarted = () => {
        // Check if running in extension popup - updated width threshold
        if (typeof chrome !== 'undefined' && chrome.tabs && window.innerWidth <= 600) {
            // In popup context - open full app with login route
            chrome.tabs.create({
                url: chrome.runtime.getURL('index.html') + '?route=login',
                active: true
            });
            // Close the popup
            window.close();
        } else {
            // In regular web context - use same approach as test button
            const testUrl = window.location.origin + window.location.pathname + '?route=login';
            console.log('Opening login URL:', testUrl);
            window.location.href = testUrl;
        }
    };



    const handleModalOpen = () => setShowModal(true);
    const handleModalClose = () => setShowModal(false);

    return (
        <div className={`relative isolate flex items-center overflow-hidden popup-hero ${isPopupContext ? 'min-h-[600px] px-4 py-6' : 'min-h-screen px-6 py-12'
            }`}>
            {/* Enhanced Background with Image */}
            <div className="absolute inset-0 -z-10">
                <div className="relative h-full w-full overflow-hidden">
                    {/* Background Image */}
                    <img
                        src={HeroImg}
                        alt="Hero Background"
                        className="absolute inset-0 w-full h-full object-cover"
                    />

                    {/* Conditional Dark Overlay - only in dark mode */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70 dark:opacity-100 opacity-0"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-900/30 via-transparent to-purple-900/30 dark:opacity-100 opacity-20"></div>

                    {/* Light mode text enhancement - subtle light overlay for better readability */}
                    <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/20 dark:opacity-0 opacity-100"></div>

                    {/* Animated Background Elements - Reduced in popup context */}
                    {!isPopupContext && (
                        <>
                            <motion.div
                                animate={{
                                    rotate: 360,
                                    scale: [1, 1.2, 1],
                                    opacity: [0.1, 0.3, 0.1]
                                }}
                                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 blur-3xl"
                            />
                            <motion.div
                                animate={{
                                    rotate: -360,
                                    scale: [1.2, 1, 1.2],
                                    opacity: [0.15, 0.4, 0.15]
                                }}
                                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                                className="absolute top-20 -right-40 h-96 w-96 rounded-full bg-gradient-to-l from-purple-500 to-pink-500 blur-3xl"
                            />
                            <motion.div
                                animate={{
                                    rotate: 180,
                                    scale: [1, 1.3, 1],
                                    opacity: [0.1, 0.25, 0.1]
                                }}
                                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                className="absolute bottom-20 left-1/2 transform -translate-x-1/2 h-64 w-64 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 blur-3xl"
                            />
                        </>
                    )}

                    {/* Floating Particles - Reduced in popup context */}
                    {[...Array(isPopupContext ? 3 : 6)].map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{
                                y: [-20, 20, -20],
                                x: [-10, 10, -10],
                                opacity: [0.3, 0.7, 0.3]
                            }}
                            transition={{
                                duration: 4 + i,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: i * 0.5
                            }}
                            className={`absolute w-2 h-2 rounded-full bg-white/40 ${i % 3 === 0 ? 'top-1/4 left-1/4' :
                                i % 3 === 1 ? 'top-1/3 right-1/4' :
                                    'bottom-1/3 left-3/4'
                                }`}
                            style={{
                                transform: `translate(${i * 100}px, ${i * 80}px)`
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Enhanced Content */}
            <div className={`relative mx-auto max-w-7xl popup-content ${isPopupContext ? 'px-4 py-8' : 'px-6 py-24 sm:py-32 lg:px-8'
                }`}>
                <motion.div
                    initial="initial"
                    animate="animate"
                    variants={staggerContainer}
                    className="text-center"
                >
                    {/* Announcement Badge */}
                    <motion.div variants={fadeInUp} className={isPopupContext ? "mb-4 flex justify-center" : "mb-8 flex justify-center"}>
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            className={`group rounded-full text-sm font-medium backdrop-blur-lg border border-white/20 bg-white/10 text-white shadow-xl hover:bg-white/20 transition-all duration-300 ${isPopupContext ? 'px-3 py-1 text-xs' : 'px-6 py-2'
                                }`}
                        >
                            <div className="flex items-center space-x-2">
                                <Wand2 className={`text-purple-400 ${isPopupContext ? 'w-3 h-3' : 'w-4 h-4'}`} />
                                <span className={isPopupContext ? 'hidden sm:inline' : ''}>New: AI-powered workflow automation available</span>
                                <span className={isPopupContext ? 'sm:hidden' : 'hidden'}>New: AI workflows</span>
                                <a href="https://docs.promptflow.me" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-300 group-hover:text-blue-200 transition-colors">
                                    Learn more
                                    <ArrowRight className={`inline ml-1 group-hover:translate-x-1 transition-transform ${isPopupContext ? 'w-2 h-2' : 'w-3 h-3'}`} />
                                </a>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Main Heading */}
                    <motion.div variants={fadeInUp} className="mx-auto max-w-4xl">
                        <h1 className={`font-bold tracking-tight text-white ${isPopupContext ? 'text-3xl sm:text-4xl' : 'text-5xl sm:text-5xl lg:text-6xl'
                            }`}>
                            <span className="block">Generate n8n</span>
                            <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                                WorkFlows
                            </span>
                            <span className={`block text-gray-200 ${isPopupContext ? 'text-xl sm:text-2xl mt-1' : 'text-4xl sm:text-3xl lg:text-4xl mt-2'
                                }`}>
                                for Your daily tasks
                            </span>
                        </h1>
                    </motion.div>

                    {/* Subtitle */}
                    <motion.p
                        variants={fadeInUp}
                        className={`mx-auto max-w-2xl leading-8 text-gray-300 ${isPopupContext ? 'mt-4 text-base' : 'mt-8 text-xl'
                            }`}
                    >
                        PromptFlow allows user to create n8n workflows without easy APIs and secure keys with just a prompt.
                        <span className="text-white font-medium"> Focus on building your product</span> while we handle the automation.
                    </motion.p>

                    {/* Features Quick List */}
                    <motion.div variants={fadeInUp} className={`flex flex-wrap justify-center gap-6 ${isPopupContext ? 'mt-6 text-sm' : 'mt-8 text-sm'
                        }`}>
                        {[
                            { icon: Settings, text: "No API Setup" },
                            { icon: Cpu, text: "Lightning Fast" },
                            { icon: Wand2, text: "Just One Prompt" }
                        ].map((feature, index) => (
                            <div key={index} className="flex items-center space-x-2 text-gray-300">
                                <feature.icon className={`text-green-400 ${isPopupContext ? 'w-4 h-4' : 'w-4 h-4'}`} />
                                <span>{feature.text}</span>
                            </div>
                        ))}
                    </motion.div>

                    {/* CTA Buttons */}
                    <motion.div
                        variants={fadeInUp}
                        className={`flex flex-col sm:flex-row items-center justify-center gap-4 ${isPopupContext ? 'mt-8' : 'mt-12'
                            }`}
                    >
                        <button
                            onClick={handleGetStarted}
                            className={`group relative bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 hover:from-blue-600 hover:via-purple-600 hover:to-blue-700 text-white font-bold rounded-xl shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 transform hover:scale-105 active:scale-95 overflow-hidden ${isPopupContext ? 'px-8 py-3 text-lg' : 'px-8 py-4 text-lg'
                                }`}
                        >
                            {/* Animated background */}
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                            {/* Shimmer effect */}
                            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

                            <span className="relative z-10 flex items-center justify-center">
                                Get Started Free
                                <ArrowRight className={`ml-2 group-hover:translate-x-1 transition-transform duration-200 ${isPopupContext ? 'w-5 h-5' : 'w-5 h-5'
                                    }`} />
                            </span>
                        </button>

                        <button
                            onClick={handleModalOpen}
                            className={`group relative bg-white/10 hover:bg-white/20 backdrop-blur-lg border-2 border-white/20 hover:border-white/40 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 overflow-hidden ${isPopupContext ? 'px-8 py-3 text-lg' : 'px-8 py-4 text-lg'
                                }`}
                        >
                            {/* Subtle glow effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>

                            <span className="relative z-10 flex items-center justify-center">
                                <Play className={`mr-2 group-hover:scale-110 transition-transform duration-200 ${isPopupContext ? 'w-5 h-5' : 'w-5 h-5'
                                    }`} />
                                Watch Demo
                            </span>
                        </button>

                        {/* Debug Test Button */}
                        {/* <button
                            onClick={() => {
                                const testUrl = window.location.origin + window.location.pathname + '?route=dashboard';
                                console.log('Test URL:', testUrl);
                                window.location.href = testUrl;
                            }}
                            className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                        >
                            🧪 Test Login Route
                        </button> */}
                    </motion.div>

                    {/* Trust Indicators */}
                    <motion.div variants={fadeInUp} className={isPopupContext ? "mt-8" : "mt-16"}>
                        <p className={`text-gray-400 mb-4 ${isPopupContext ? 'text-xs' : 'text-sm'}`}>Trusted by developers worldwide</p>
                        <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
                            {/* Stats */}
                            {/* <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">10K+</div>
                  <div className="text-xs text-gray-400">Active Users</div>
                </div>
                <div className="w-px h-8 bg-gray-600"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">99.9%</div>
                  <div className="text-xs text-gray-400">Uptime</div>
                </div>
                <div className="w-px h-8 bg-gray-600"></div>
                <div className="text-center">
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <div className="text-xs text-gray-400">5.0 Rating</div>
                </div>
              </div> */}
                        </div>
                    </motion.div>
                </motion.div>

                {/* Floating Elements - Hidden in popup context */}
                {!isPopupContext && (
                    <>
                        <motion.div
                            variants={floatingAnimation}
                            animate="animate"
                            className="absolute top-20 left-20 hidden lg:block"
                        >
                            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center shadow-2xl">
                                <Bot className="w-8 h-8 text-white" />
                            </div>
                        </motion.div>

                        <motion.div
                            variants={floatingAnimation}
                            animate="animate"
                            className="absolute top-40 right-20 hidden lg:block"
                            style={{ animationDelay: '2s' }}
                        >
                            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-400 to-pink-500 flex items-center justify-center shadow-2xl">
                                <Workflow className="w-6 h-6 text-white" />
                            </div>
                        </motion.div>

                        <motion.div
                            variants={floatingAnimation}
                            animate="animate"
                            className="absolute bottom-32 left-32 hidden lg:block"
                            style={{ animationDelay: '4s' }}
                        >
                            <div className="w-14 h-14 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-500 flex items-center justify-center shadow-2xl">
                                <Network className="w-7 h-7 text-white" />
                            </div>
                        </motion.div>
                    </>
                )}
            </div>

            {/* Enhanced Demo Modal */}
            {showModal && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[999] flex items-center justify-center bg-black/90 backdrop-blur-lg px-6"
                    role="dialog"
                    aria-modal="true"
                    tabIndex="-1"
                    onClick={handleModalClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="bg-gray-900/90 backdrop-blur-xl rounded-2xl max-w-6xl w-full max-h-[90vh] relative p-2 border border-white/10 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/10">
                            <div>
                                <h3 className="text-xl font-semibold text-white">PromptFlow Demo</h3>
                                <p className="text-sm text-gray-400">See how easy workflow automation can be</p>
                            </div>
                            <button
                                onClick={handleModalClose}
                                className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all duration-200 hover:rotate-90"
                                aria-label="Close modal"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6">
                            <div className="aspect-video rounded-xl overflow-hidden bg-gray-800">
                                <iframe
                                    src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                                    loading="lazy"
                                    title="PromptFlow Demo"
                                    allow="clipboard-write"
                                    allowFullScreen
                                    frameBorder="0"
                                    className="w-full h-full rounded-xl"
                                />
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex items-center justify-center p-6 border-t border-white/10">
                            <button
                                className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 hover:from-blue-600 hover:via-purple-600 hover:to-blue-700 text-white text-lg font-bold rounded-xl shadow-2xl hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105 active:scale-95 overflow-hidden"
                            >
                                {/* Animated background */}
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                                {/* Shimmer effect */}
                                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

                                <span className="relative z-10 flex items-center justify-center">
                                    Get Started Now
                                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                                </span>
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
}