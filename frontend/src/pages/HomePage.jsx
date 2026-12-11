import { Link } from "react-router-dom";
import {
  Phone,
  MapPin,
  ShieldCheck,
  Plane,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Star,
  Building2,
  Mail,
  Calendar,
} from "lucide-react";

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-r from-[#E1F0F0] via-[#F4F9F9] to-[#E1F0F0] border-b border-slate-200/80">
        <div className="absolute -top-20 -left-20 w-md h-112 bg-[#0D6E6E]/18 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-md h-112 bg-[#0D6E6E]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 md:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#0D6E6E]/20 text-xs font-semibold text-[#0D6E6E] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#D99B26]" />
              <span>
                Trusted Hajj & Umrah Agency •{" "}
                <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
                  کراچی کی قابلِ اعتماد ٹریول ایجنسی
                </span>
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="text-4xl md:text-5xl font-extrabold leading-[1.15] tracking-tight text-slate-900">
                Your Sacred Journey to{" "}
                <span className="text-[#0D6E6E]">Makkah & Madinah</span>
              </h2>
              <p
                className="urdu-sticker text-2xl md:text-3xl pt-1"
                dir="rtl"
                lang="ur"
              >
                مکہ مکرمہ اور مدینہ منورہ کا بابرکت اور پُرسکون سفر
              </p>
            </div>

            <div className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl">
              <p>
                Complete Hajj and Umrah packages with fast Saudi visa, return
                tickets, comfortable hotels near Haram, and full guidance.
              </p>
              <p
                className="urdu-sticker-sm text-base md:text-lg mt-2"
                dir="rtl"
                lang="ur"
              >
                سعودی ویزا، واپسی کے ٹکٹ، حرم شریف کے قریب بہترین ہوٹلز اور مکمل
                رہنمائی کے ساتھ حج و عمرہ کے مکمل پیکجز۔
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white font-semibold text-sm shadow-md transition"
              >
                <span>Explore Packages •</span>
                <span dir="rtl" lang="ur" className="urdu-sticker-sm text-sm">
                  پیکجز دیکھیں
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="tel:03222201098"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 font-semibold text-sm shadow-2xs transition"
              >
                <Phone className="w-4 h-4 text-[#0D6E6E]" /> Call 0322-2201098
              </a>
            </div>

            <div className="pt-6 grid grid-cols-3 gap-4 sm:gap-6 max-w-xl border-t border-slate-200">
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900 whitespace-nowrap">
                  100%
                </p>
                <p className="text-xs text-slate-600 font-medium whitespace-nowrap">
                  Direct Visa •{" "}
                  <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
                    فوری ویزا
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-[#0D6E6E] whitespace-nowrap">
                  700m–800m
                </p>
                <p className="text-xs text-slate-600 font-medium whitespace-nowrap">
                  Haram Distance •{" "}
                  <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
                    حرم سے فاصلہ
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900 whitespace-nowrap">
                  24/7
                </p>
                <p className="text-xs text-slate-600 font-medium whitespace-nowrap">
                  Full Support •{" "}
                  <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
                    مکمل رہنمائی
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center">
            <div className="w-full max-w-md bg-white text-slate-900 rounded-4xl overflow-hidden shadow-xl border border-slate-200/80 relative">
              <div className="h-44 relative bg-slate-900">
                <img
                  src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80"
                  alt="Masjid al-Haram Makkah"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />
                <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-slate-900 px-3.5 py-1 rounded-full text-xs font-bold shadow-sm">
                  <Star className="w-3.5 h-3.5 text-[#D99B26] fill-[#D99B26]" />
                  <span>
                    Fast Visa •{" "}
                    <span
                      dir="rtl"
                      lang="ur"
                      className="urdu-sticker-sm text-xs"
                    >
                      فوری ویزا
                    </span>
                  </span>
                </span>
              </div>

              <div className="px-7 pb-8 pt-0 text-center relative">
                <div className="-mt-16 mb-3 inline-block">
                  <img
                    src="/logo.png"
                    alt="Haramain-e-Tayyaba Emblem"
                    className="w-28 h-28 rounded-full object-cover bg-white p-1.5 shadow-xl ring-4 ring-white"
                  />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900">
                  Haramain-e-Tayyaba
                </h3>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0D6E6E] mt-0.5">
                  Hajj & Umrah Services •{" "}
                  <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
                    حج و عمرہ ٹورز
                  </span>
                </p>

                <div className="mt-5 bg-[#F4F7F8] rounded-2xl p-4 text-left space-y-2.5 text-sm border border-slate-200/70">
                  <div className="flex items-center gap-2.5 font-medium text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#0D6E6E] shrink-0" />
                    <span>
                      Direct Visa & Tickets (
                      <span
                        dir="rtl"
                        lang="ur"
                        className="urdu-sticker-sm text-xs"
                      >
                        ویزا اور ایئر ٹکٹ
                      </span>
                      )
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 font-medium text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#0D6E6E] shrink-0" />
                    <span>
                      Economy & 5-Star Packages (
                      <span
                        dir="rtl"
                        lang="ur"
                        className="urdu-sticker-sm text-xs"
                      >
                        تمام کیٹیگریز
                      </span>
                      )
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 font-medium text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#0D6E6E] shrink-0" />
                    <span>
                      Ziyarat & AC Transport (
                      <span
                        dir="rtl"
                        lang="ur"
                        className="urdu-sticker-sm text-xs"
                      >
                        زیارات اور ٹرانسپورٹ
                      </span>
                      )
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Services Section */}
      <section id="services" className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
              Our Services •{" "}
              <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
                ہماری خدمات
              </span>
            </span>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
              Complete Care for Pilgrims •{" "}
              <span dir="rtl" lang="ur" className="urdu-sticker text-2xl">
                زائرین کے لیے مکمل سہولیات
              </span>
            </h3>
          </div>
          <Link
            to="/packages"
            className="text-sm font-semibold text-[#0D6E6E] hover:underline flex items-center gap-1"
          >
            View All Packages <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#0D6E6E]/40 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF5F5] flex items-center justify-center text-[#0D6E6E]">
              <Plane className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">
              Umrah Packages •{" "}
              <span dir="rtl" lang="ur" className="urdu-sticker-sm text-base">
                عمرہ پیکجز
              </span>
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              7, 14, 21 & 28 days Umrah packages for individuals and families
              with comfortable hotels in Makkah & Madinah.
            </p>
            <p
              className="urdu-sticker-sm text-sm pt-1"
              dir="rtl"
              lang="ur"
            >
              فیملی اور گروپس کے لیے 7، 14، 21 اور 28 دن کے بہترین عمرہ پیکجز۔
            </p>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#0D6E6E]/40 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF5F5] flex items-center justify-center text-[#0D6E6E]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">
              Hajj Guidance •{" "}
              <span dir="rtl" lang="ur" className="urdu-sticker-sm text-base">
                حج کی رہنمائی
              </span>
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Complete Hajj arrangements, experienced Muallim support, and full
              training before your flight.
            </p>
            <p
              className="urdu-sticker-sm text-sm pt-1"
              dir="rtl"
              lang="ur"
            >
              تجربہ کار معلم کی نگرانی میں حج کے تمام انتظامات اور روانگی سے قبل
              مکمل تربیت۔
            </p>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#0D6E6E]/40 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF5F5] flex items-center justify-center text-[#0D6E6E]">
              <Building2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">
              Nearby Hotels •{" "}
              <span dir="rtl" lang="ur" className="urdu-sticker-sm text-base">
                حرم کے قریب ہوٹلز
              </span>
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Clean hotels within 700m–800m distance from Haram with clear
              pricing and no hidden charges.
            </p>
            <p
              className="urdu-sticker-sm text-sm pt-1"
              dir="rtl"
              lang="ur"
            >
              حرم شریف سے 700 تا 800 میٹر کے فاصلے پر صاف ستھرے ہوٹلز، بغیر کسی
              پوشیدہ چارجز کے۔
            </p>
          </div>
        </div>
      </section>

      {/* Founders & Office Contact */}
      <section id="contact" className="max-w-7xl mx-auto px-6 pb-16">
        <div className="bg-linear-to-br from-[#0B4F4F] to-[#0F6A6A] text-white rounded-4xl p-10 md:p-14 shadow-xl grid md:grid-cols-2 gap-12 items-center relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-teal-300/15 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-5 relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 text-xs font-semibold text-[#F5C451]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Est. 30 Nov 2025 • New Karachi</span>
            </span>

            <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Visit Our Office
            </h3>

            <div className="space-y-3 text-sm md:text-base text-teal-50">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F5C451] shrink-0 mt-0.5" />
                <p className="font-medium text-white">
                  Near Jama Eidgaah Cricket Ground, Sector 11-G, Godhra Colony,
                  New Karachi.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#F5C451] shrink-0" />
                <a
                  href="mailto:haramainetayyaba@gmail.com"
                  className="font-medium text-white hover:text-[#F5C451] transition"
                >
                  haramainetayyaba@gmail.com
                </a>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="https://www.facebook.com/profile.php?id=61585329759044"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition"
              >
                <span>Facebook</span>
              </a>

              <a
                href="https://www.instagram.com/haramain.e.tayyaba"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition"
              >
                <span>Instagram</span>
              </a>

              <a
                href="https://www.tiktok.com/@haramain.e.tayyaba"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition"
              >
                <span>TikTok</span>
              </a>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5 relative z-10">
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-6 border border-white/15 space-y-2.5">
              <p className="text-xs font-semibold text-[#F5C451] uppercase tracking-wider">
                Co-Founder & Owner
              </p>
              <h4 className="text-lg font-bold text-white">Tahir Bhurkani</h4>
              <div className="space-y-1.5 text-sm font-medium pt-1 text-white">
                <a
                  href="tel:03222201098"
                  className="flex items-center gap-2 hover:text-[#F5C451] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F5C451]" /> 0322-2201098
                </a>
                <a
                  href="tel:03332201098"
                  className="flex items-center gap-2 hover:text-[#F5C451] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F5C451]" /> 0333-2201098
                </a>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-6 border border-white/15 space-y-2.5">
              <p className="text-xs font-semibold text-[#F5C451] uppercase tracking-wider">
                Co-Founder & Owner
              </p>
              <h4 className="text-lg font-bold text-white">
                Shah Khalid Bhukri
              </h4>
              <div className="space-y-1.5 text-sm font-medium pt-1 text-white">
                <a
                  href="tel:03002414379"
                  className="flex items-center gap-2 hover:text-[#F5C451] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F5C451]" /> 0300-2414379
                </a>
                <a
                  href="tel:03142282625"
                  className="flex items-center gap-2 hover:text-[#F5C451] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F5C451]" /> 0314-2282625
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}