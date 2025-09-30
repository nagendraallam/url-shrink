"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) {
          router.push("/dashboard");
        }
      })
      .catch(() => {});
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <nav className="flex justify-between items-center mb-16">
          <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            ChotaLink
          </h1>
          <div className="space-x-4">
            <button
              onClick={() => router.push("/login")}
              className="px-6 py-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium transition"
            >
              Login
            </button>
            <button
              onClick={() => router.push("/signup")}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
            >
              Sign Up
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Shorten URLs.
            <br />
            <span className="text-indigo-600 dark:text-indigo-400">
              Track Clicks.
            </span>
            <br />
            Grow Faster.
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
            Built for sellers sharing links via WhatsApp, SMS, and QR codes.
            Fast redirects, detailed analytics, and enterprise-grade
            reliability.
          </p>

          <button
            onClick={() => router.push("/signup")}
            className="px-8 py-4 bg-indigo-600 text-white text-lg rounded-lg hover:bg-indigo-700 transition font-medium shadow-lg"
          >
            Get Started Free
          </button>
        </div>

        {/* Features */}
        <div className="max-w-6xl mx-auto mt-24 grid md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Lightning Fast
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Sub-100ms redirects with global edge network. Your customers never
              wait.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Track Everything
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Detailed click analytics, referrer tracking, and daily reports.
              Know what works.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
            <div className="text-3xl mb-4">🔒</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Secure & Reliable
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Enterprise-grade security, automatic backups, and 99.9% uptime
              guarantee.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="max-w-4xl mx-auto mt-24 text-center">
          <div className="grid grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                &lt;50ms
              </div>
              <div className="text-gray-600 dark:text-gray-300 mt-2">
                Average Redirect
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                99.9%
              </div>
              <div className="text-gray-600 dark:text-gray-300 mt-2">
                Uptime
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                Billions
              </div>
              <div className="text-gray-600 dark:text-gray-300 mt-2">
                Clicks/Month
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
