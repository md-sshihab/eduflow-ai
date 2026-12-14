import { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap, Users, BookOpen, CalendarCheck,
  Wallet, ClipboardList, BrainCircuit, ArrowRight,
  CheckCircle2, Menu
} from "lucide-react";

const features = [
  { icon: Users, title: "Student Management", desc: "Manage student profiles, applications and enrollments." },
  { icon: GraduationCap, title: "Teacher Management", desc: "Manage teachers, applications and academic activities." },
  { icon: BookOpen, title: "Courses & Batches", desc: "Organize courses, batches and class schedules." },
  { icon: CalendarCheck, title: "Attendance Tracking", desc: "Track daily attendance and monitor participation." },
  { icon: Wallet, title: "Fees & Payments", desc: "Manage student fees, payments and outstanding dues." },
  { icon: BrainCircuit, title: "AI Assistant", desc: "Get useful answers with AI-powered knowledge retrieval." },
];

export default function Home() {
  const [showGetStarted, setShowGetStarted] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold text-indigo-700">
            <GraduationCap size={32} /> EduFlow AI
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="font-medium text-slate-600 hover:text-indigo-700">Features</a>
            <a href="#how-it-works" className="font-medium text-slate-600 hover:text-indigo-700">How it works</a>
            <a href="#about" className="font-medium text-slate-600 hover:text-indigo-700">About</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden rounded-lg px-4 py-2 font-semibold text-indigo-700 hover:bg-indigo-50 sm:block">Login</Link>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowGetStarted(!showGetStarted)}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
              >
                Get Started <ArrowRight className="ml-1 inline" size={17}/>
              </button>

              {showGetStarted && (
                <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-slate-100 bg-white py-2 shadow-xl">
                  <Link onClick={() => setShowGetStarted(false)} to="/register" className="block px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">Register Your Center</Link>
                  <Link onClick={() => setShowGetStarted(false)} to="/student-register" className="block px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">Apply as Student</Link>
                  <Link onClick={() => setShowGetStarted(false)} to="/teacher-register" className="block px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700">Apply as Teacher</Link>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main>
        <section className="overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm">
                <BrainCircuit size={17}/> Smarter Coaching Center Management
              </div>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-6xl">
                Manage your coaching center <span className="text-indigo-600">smarter with AI.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                One simple platform to manage students, teachers, courses, attendance, fees and exams, with an AI assistant ready to help.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link to="/register" className="rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700">Register Your Center <ArrowRight className="ml-2 inline" size={18}/></Link>
                <Link to="/login" className="rounded-xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700">Sign In</Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
                {["Student management", "Academic tracking", "AI-powered support"].map(x => <span key={x} className="flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600"/>{x}</span>)}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-indigo-200 to-cyan-100 blur-2xl opacity-70"/>
              <div className="relative rounded-3xl border border-white bg-white p-6 shadow-2xl shadow-indigo-200/60">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div><p className="text-sm text-slate-500">Center overview</p><h3 className="text-xl font-bold">Dashboard</h3></div>
                  <span className="rounded-lg bg-indigo-50 p-3 text-indigo-600"><GraduationCap size={25}/></span>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  {[["Students","1,250",Users],["Teachers","48",GraduationCap],["Courses","32",BookOpen],["Attendance","94%",CalendarCheck]].map(([label,value,Icon]) => (
                    <div key={label} className="rounded-2xl bg-slate-50 p-5">
                      <Icon className="mb-4 text-indigo-600" size={23}/>
                      <p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl bg-indigo-600 p-5 text-white">
                  <div className="flex items-center gap-3"><BrainCircuit size={27}/><div><p className="font-bold">EduFlow AI Assistant</p><p className="text-sm text-indigo-100">Your intelligent management companion</p></div></div>
                  <p className="mt-4 rounded-xl bg-white/15 p-3 text-sm">Ask about attendance, student records, fees or exam results...</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-bold uppercase tracking-widest text-indigo-600">Everything in one place</p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">Powerful tools for your coaching center</h2>
            <p className="mt-4 text-slate-600">Spend less time managing operations and more time helping students succeed.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({icon:Icon,title,desc}) => <div key={title} className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100">
              <div className="mb-5 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600"><Icon size={27}/></div>
              <h3 className="text-xl font-bold text-slate-900">{title}</h3><p className="mt-3 leading-7 text-slate-600">{desc}</p>
            </div>)}
          </div>
        </section>

        <section id="how-it-works" className="bg-slate-50 px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="text-center"><p className="font-bold uppercase tracking-widest text-indigo-600">Simple workflow</p><h2 className="mt-3 text-3xl font-extrabold text-slate-900">Get started in three steps</h2></div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[["01","Register your center","Create your coaching center account."],["02","Set up your academics","Add courses, batches, teachers and students."],["03","Manage with intelligence","Track operations and get help from your AI assistant."]].map(([n,t,d]) => <div key={n} className="rounded-2xl bg-white p-8 shadow-sm"><span className="text-4xl font-black text-indigo-200">{n}</span><h3 className="mt-4 text-xl font-bold">{t}</h3><p className="mt-3 leading-7 text-slate-600">{d}</p></div>)}
            </div>
          </div>
        </section>

        <section id="about" className="px-6 py-20">
          <div className="mx-auto max-w-5xl rounded-3xl bg-indigo-700 px-8 py-14 text-center text-white md:px-16">
            <BrainCircuit className="mx-auto mb-5" size={42}/>
            <h2 className="text-3xl font-extrabold md:text-4xl">Ready to simplify your coaching center?</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-indigo-100">Bring your academic operations together and experience smarter management with EduFlow AI.</p>
            <Link to="/register" className="mt-8 inline-flex items-center rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 hover:bg-indigo-50">Get Started <ArrowRight className="ml-2" size={18}/></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} EduFlow AI. All rights reserved.</p>
          <div className="flex gap-5"><Link to="/login" className="hover:text-indigo-700">Login</Link><Link to="/register" className="hover:text-indigo-700">Register</Link></div>
        </div>
      </footer>
    </div>
  );
}
