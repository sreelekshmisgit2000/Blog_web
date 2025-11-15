import { Shield, Award, Scale, Briefcase, Calculator, Users, FileText, Building2, Gavel, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen font-sans">

      {/* Hero Section */}
  <section className="relative h-screen bg-gradient-to-r from-blue-900 via-blue-800 to-purple-800 flex items-center justify-center text-center text-white px-6">
  <div className="max-w-3xl">
    <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
      Professionalism & <span className="text-yellow-400">Excellence</span>
    </h1>
    <p className="text-lg md:text-xl mb-10 opacity-90">
      We provide personalized service, trust, and credibility to ensure every client receives the highest level of satisfaction and security.
    </p>
    <div className="flex justify-center gap-6">
      <button
        className="bg-yellow-400 hover:bg-yellow-500 text-blue-900 px-8 py-3 rounded-lg shadow-lg font-semibold cursor-not-allowed opacity-90 transition"
        disabled
      >
        Login
      </button>
      <button
        className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-lg shadow-lg font-semibold cursor-not-allowed opacity-90 transition"
        disabled
      >
        Sign Up
      </button>
    </div>
  </div>
</section>

      {/* 3 Pillars Section */}
      <section className="py-20 bg-gradient-to-b from-gray-100 to-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">Nossos Valores</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { icon: Shield, title: "CONFIANÇA", desc: "Fortalecemos a confiança com trabalho íntegro e qualidade." },
              { icon: Award, title: "CREDIBILIDADE", desc: "Excelência em serviços consistentes e uniformes." },
              { icon: Scale, title: "ÉTICA", desc: "Guiados por ética e responsabilidade em tudo que fazemos." }
            ].map((pillar, i) => (
              <div
                key={i}
                className="bg-white p-8 rounded-2xl shadow-xl transform hover:-translate-y-2 hover:scale-105 transition-all"
              >
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-6 text-white">
                  <pillar.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{pillar.title}</h3>
                <p className="text-gray-600 text-sm">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-gradient-to-b from-purple-50 to-purple-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">Serviços</h2>
          <p className="text-lg text-gray-700 mb-12">Conheça nosso portfólio de serviços modernos e eficazes</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Briefcase, title: "Assessoria Empresarial", desc: "Apresentação prática e clara de conceitos financeiros." },
              { icon: Calculator, title: "Contábil", desc: "Estudo e interpretação de informações financeiras." },
              { icon: Users, title: "Recursos Humanos", desc: "Valorização e gestão eficiente do capital humano." },
              { icon: FileText, title: "Fiscal", desc: "Gestão tributária segura e inteligente." },
              { icon: Building2, title: "Societário", desc: "Gestão societária completa e profissional." },
              { icon: Gavel, title: "Planejamento Tributário", desc: "Redução legal da carga fiscal com estratégia correta." }
            ].map((service, i) => (
              <div
                key={i}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-transform transform hover:-translate-y-1 hover:scale-105 border border-gray-200"
              >
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mb-6 mx-auto hover:scale-110 transition-transform">
                  <service.icon className="w-8 h-8 text-blue-700" />
                </div>
                <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-4 text-sm">{service.desc}</p>
                <button className="text-blue-700 font-medium hover:underline inline-flex items-center gap-1 text-sm">
                  Saiba mais <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-lg">© 2025 MyBlog Contabilidade. Todos os direitos reservados.</p>
        </div>
      </footer>

    </div>
  );
}
