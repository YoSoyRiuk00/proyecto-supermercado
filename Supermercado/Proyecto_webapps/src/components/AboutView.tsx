import React from 'react';
import {
  BookOpen,
  Boxes,
  Cpu,
  GraduationCap,
  Layers,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { HERO_IMAGE } from '../data/seedData';

export const AboutView: React.FC = () => {
  const pillars = [
    {
      icon: Boxes,
      title: 'Control de inventario en tiempo real',
      desc: 'Cada venta confirmada descuenta automáticamente las existencias y genera alertas tempranas cuando un artículo entra en nivel bajo o se agota, evitando quiebres de stock.',
    },
    {
      icon: TrendingUp,
      title: 'Automatización de precios al detal y al por mayor',
      desc: 'El sistema aplica reglas tarifarias dinámicas según la modalidad elegida y el umbral mínimo de unidades, eliminando errores manuales de facturación.',
    },
    {
      icon: Layers,
      title: 'Integración de proveedores y distribuidores',
      desc: 'Centraliza el directorio de empresas abastecedoras y las rutas de distribución logística para coordinar reposiciones y entregas de manera ordenada.',
    },
    {
      icon: Cpu,
      title: 'Persistencia local y toma de decisiones',
      desc: 'Los indicadores estadísticos permiten visualizar ventas simuladas por categoría y gestionar pedidos desde computadoras, tabletas o teléfonos móviles.',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Main Project Identity Card */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <GraduationCap className="w-4 h-4" />
            <span>Proyecto Académico · Demostración Escolar</span>
          </div>

          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight text-balance">
            Acerca del proyecto: Supermercado Digital
          </h2>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            <strong>Supermercado Digital</strong> es una plataforma web interactiva diseñada para
            simular de manera realista los procesos comerciales, operativos y logísticos de un
            supermercado moderno, permitiendo comprender cómo los sistemas informáticos optimizan la
            gestión diaria de un negocio minorista y mayorista.
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-sm">
            <div>
              <dt className="text-xs text-slate-500 font-medium">Proyecto</dt>
              <dd className="font-display font-bold text-slate-900 mt-0.5">
                Supermercado Digital
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 font-medium flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                <span>Asignatura</span>
              </dt>
              <dd className="font-display font-bold text-slate-900 mt-0.5">
                Avance Tecnológico
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500 font-medium flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-orange-600" />
                <span>Integrantes</span>
              </dt>
              <dd className="mt-1.5 flex flex-wrap items-center gap-x-6 gap-y-1 font-display font-bold text-slate-900">
                <span>• Marlon Peraza</span>
                <span>• Alejandro Rodríguez</span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-emerald-950">
          <img
            src={HERO_IMAGE}
            alt="Supermercado Digital - Proyecto escolar de Avance Tecnológico"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-6">
            <p className="text-xs text-emerald-100 leading-relaxed">
              Simulación educativa sin pagos reales ni datos personales reales.
            </p>
          </div>
        </div>
      </section>

      {/* Objective & Technology Role */}
      <section className="space-y-4">
        <div>
          <h3 className="font-display font-bold text-xl text-slate-900">
            Objetivo y aporte de la tecnología en la administración
          </h3>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            El objetivo principal de este proyecto es demostrar cómo la digitalización transforma la
            administración tradicional de un supermercado. En lugar de depender de registros en
            papel o cálculos manuales propensos a errores, una plataforma web centralizada conecta
            el catálogo de ventas con el almacén, los proveedores, los distribuidores y la gerencia.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-slate-900">{item.title}</h4>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Academic Disclaimer */}
      <section className="bg-orange-50/70 border border-orange-200 rounded-xl p-5 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
        <div className="text-sm text-slate-700 leading-relaxed">
          <p className="font-display font-bold text-slate-900">
            Nota sobre demostración escolar y privacidad
          </p>
          <p className="mt-1">
            Toda la información precargada (productos, precios, empresas proveedoras, distribuidores,
            teléfonos, correos y pedidos) es completamente ficticia. La aplicación funciona de forma
            autónoma en el navegador guardando los cambios en <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-orange-200">localStorage</code>,
            sin requerir cuentas personales, contraseñas ni claves privadas.
          </p>
        </div>
      </section>
    </div>
  );
};
