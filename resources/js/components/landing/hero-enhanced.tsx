import { register, dashboard } from '@/routes';
import { Link } from '@inertiajs/react';
import { Package, TrendingUp, Zap, Shield, BarChart3, ArrowRight } from 'lucide-react';

export default function HeroEnhanced() {
    return (
        <section
            id="home"
            className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 px-4 py-24 sm:px-6 lg:px-8"
        >
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -left-4 top-0 h-72 w-72 animate-blob rounded-full bg-purple-300 opacity-20 mix-blend-multiply blur-xl filter"></div>
                <div className="animation-delay-2000 absolute -right-4 top-0 h-72 w-72 animate-blob rounded-full bg-yellow-300 opacity-20 mix-blend-multiply blur-xl filter"></div>
                <div className="animation-delay-4000 absolute -bottom-8 left-20 h-72 w-72 animate-blob rounded-full bg-pink-300 opacity-20 mix-blend-multiply blur-xl filter"></div>
            </div>

            <div className="relative mx-auto max-w-7xl">
                <div className="grid items-center gap-12 lg:grid-cols-2">
                    <div className="space-y-8">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-lg">
                            <Zap className="h-4 w-4" />
                            <span>Next-Gen Warehouse Management</span>
                        </div>

                        <h1 className="font-manrope text-6xl font-extrabold leading-tight text-slate-900 lg:text-7xl">
                            <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-indigo-600 bg-clip-text text-transparent">
                                AIM Warehouse
                            </span>
                            <br />
                            <span className="text-slate-800">Power Your Operations</span>
                        </h1>
                        
                        <p className="text-xl leading-relaxed text-slate-600">
                            Transform your warehouse management with real-time insights, 
                            intelligent automation, and powerful analytics. Built for speed, 
                            designed for scale.
                        </p>

                        {/* Feature pills */}
                        <div className="flex flex-wrap gap-3">
                            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
                                <Package className="h-4 w-4 text-blue-600" />
                                <span className="text-sm font-medium text-slate-700">Real-time Tracking</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
                                <TrendingUp className="h-4 w-4 text-green-600" />
                                <span className="text-sm font-medium text-slate-700">Smart Analytics</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
                                <Shield className="h-4 w-4 text-purple-600" />
                                <span className="text-sm font-medium text-slate-700">100% Secure</span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <Link
                                href={register()}
                                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-4 font-inter text-base font-bold text-white shadow-xl transition-all hover:scale-105 hover:shadow-2xl"
                            >
                                Get Started Free
                                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link
                                href={dashboard()}
                                className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-8 py-4 font-inter text-base font-bold text-slate-700 shadow-lg transition-all hover:border-blue-600 hover:text-blue-600"
                            >
                                <BarChart3 className="h-5 w-5" />
                                View Demo
                            </Link>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-8 pt-4">
                            <div>
                                <div className="text-3xl font-bold text-slate-900">2,847+</div>
                                <div className="text-sm text-slate-600">SKUs Managed</div>
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-slate-900">99.9%</div>
                                <div className="text-sm text-slate-600">Accuracy Rate</div>
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-slate-900">24/7</div>
                                <div className="text-sm text-slate-600">Real-time Sync</div>
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-cyan-600 to-indigo-600 p-1 shadow-2xl">
                            <div className="flex h-full items-center justify-center rounded-3xl bg-slate-900">
                                {/* Dashboard Preview */}
                                <div className="w-full space-y-4 p-8">
                                    {/* Mock stats cards */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-4 backdrop-blur-sm">
                                            <div className="text-sm text-cyan-300">Total Items</div>
                                            <div className="text-2xl font-bold text-white">18,392</div>
                                            <div className="text-xs text-green-400">↑ 12.5%</div>
                                        </div>
                                        <div className="rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-4 backdrop-blur-sm">
                                            <div className="text-sm text-pink-300">Active POs</div>
                                            <div className="text-2xl font-bold text-white">124</div>
                                            <div className="text-xs text-green-400">↑ 8.2%</div>
                                        </div>
                                    </div>
                                    {/* Mock chart */}
                                    <div className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                                        <div className="mb-2 text-sm text-white/70">Inventory Overview</div>
                                        <div className="flex h-24 items-end justify-between gap-2">
                                            {[40, 70, 45, 80, 55, 90, 65].map((height, i) => (
                                                <div
                                                    key={i}
                                                    className="w-full rounded-t bg-gradient-to-t from-cyan-500 to-blue-500"
                                                    style={{ height: `${height}%` }}
                                                ></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Floating elements */}
                        <div className="absolute -right-4 -top-4 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 p-4 shadow-xl animate-bounce-slow">
                            <TrendingUp className="h-6 w-6 text-white" />
                        </div>
                        <div className="absolute -bottom-4 -left-4 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 p-4 shadow-xl animate-bounce-slow animation-delay-1000">
                            <Package className="h-6 w-6 text-white" />
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                .animate-blob {
                    animation: blob 7s infinite;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
                .animation-delay-4000 {
                    animation-delay: 4s;
                }
                @keyframes bounce-slow {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                .animate-bounce-slow {
                    animation: bounce-slow 3s ease-in-out infinite;
                }
                .animation-delay-1000 {
                    animation-delay: 1s;
                }
            `}</style>
        </section>
    );
}
