import React, { useEffect, useState } from 'react';
import styles from './Dashboard.module.css';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className={styles.customTooltip}>
        <p><strong>{label}</strong></p>
        {payload.map((item) => (
          <p key={item.dataKey} style={{ color: item.color }}>
            {item.name}: <strong>{item.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function Dashboard() {
  const [metricas, setMetricas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataFiltro, setDataFiltro] = useState('');

  useEffect(() => {
    fetch('http://localhost:4000/metricas-diarias')
      .then(res => {
        if (!res.ok) throw new Error('Erro ao carregar dados');
        return res.json();
      })
      .then(data => {
        setMetricas(data);
        if (data.length) setDataFiltro(data[data.length - 1].data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className={styles.loader} aria-label="Carregando"></div>;
  if (error) return <p className={styles.error}>Erro: {error}</p>;
  if (!metricas.length) return <p className={styles.emptyMessage}>Nenhuma métrica encontrada.</p>;

  const metricasFiltradas = metricas.filter(m => m.data === dataFiltro);

  // KPIs resumidos (total visualizações, cliques e conversões no filtro)
  const totalVisualizacoes = metricasFiltradas.reduce((acc, cur) => acc + cur.visualizacoes, 0);
  const totalCliques = metricasFiltradas.reduce((acc, cur) => acc + cur.cliques, 0);
  const totalConversoes = metricasFiltradas.reduce((acc, cur) => acc + cur.conversoes, 0);

  // Dados para gráfico de barras - visualizações
  const dadosVisualizacoes = metricasFiltradas.map(m => ({
    pagina: m.titulo_pagina || m.pagina_id,
    visualizacoes: m.visualizacoes,
  }));

  // Dados para gráfico de linhas - cliques e conversões por data (todos os dados)
  const dadosLinhasMap = {};
  metricas.forEach(m => {
    if (!dadosLinhasMap[m.data]) {
      dadosLinhasMap[m.data] = { data: m.data, cliques: 0, conversoes: 0 };
    }
    dadosLinhasMap[m.data].cliques += m.cliques;
    dadosLinhasMap[m.data].conversoes += m.conversoes;
  });
  const dadosLinhas = Object.values(dadosLinhasMap);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Dashboard Analytics</h1>

      <div className={styles.filterContainer}>
        <label htmlFor="filtroData" className={styles.filterLabel}>Filtrar por data:</label>
        <input
          id="filtroData"
          type="date"
          className={styles.filterDate}
          value={dataFiltro}
          min={metricas[0].data}
          max={metricas[metricas.length - 1].data}
          onChange={e => setDataFiltro(e.target.value)}
        />
      </div>

      {/* KPIs */}
      <div className={styles.kpiContainer}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiNumber}>{totalVisualizacoes}</div>
          <div className={styles.kpiLabel}>Visualizações</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiNumber}>{totalCliques}</div>
          <div className={styles.kpiLabel}>Cliques</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiNumber}>{totalConversoes}</div>
          <div className={styles.kpiLabel}>Conversões</div>
        </div>
      </div>

      {/* Gráficos em grid */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h2 className={styles.sectionTitle}>Visualizações por Página ({dataFiltro})</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={dadosVisualizacoes}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <XAxis dataKey="pagina" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="visualizacoes" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartCard}>
          <h2 className={styles.sectionTitle}>Cliques e Conversões por Dia</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={dadosLinhas}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="cliques" stroke="#22c55e" />
              <Line type="monotone" dataKey="conversoes" stroke="#eab308" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
