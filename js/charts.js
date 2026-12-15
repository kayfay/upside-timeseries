document.addEventListener('DOMContentLoaded', () => {
    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js not loaded - showing fallback images');
        showFallbacks();
        return;
    }

    const data = window.dashboardData ? window.dashboardData.time_series : null;

    // If no data, show fallbacks
    if (!data || data.length === 0) {
        showFallbacks();
        return;
    }

    const labels = data.map(d => d.date);
    const values = data.map(d => Number(d.value) || 0);
    const meanVal = values.reduce((a, b) => a + b, 0) / (values.length || 1);
    const peakVal = Math.max(...values);
    const lowVal = Math.min(...values);

    // Chart.js Default Font (operational-light WCAG 2.1 AA ink)
    Chart.defaults.font.family = "'Inter', system-ui, -apple-system, sans-serif";
    Chart.defaults.color = '#475569';

    // 1. Trajectory Chart (viz-design-engine: truthful line without truncated filled area, mean benchmark, visible X axis)
    const ctx1 = document.getElementById('chart-trajectory');
    if (ctx1) {
        new Chart(ctx1, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Weekly Sales',
                        data: values,
                        borderColor: '#0072B2',
                        backgroundColor: 'transparent',
                        borderWidth: 2.5,
                        pointRadius: values.map(v => (v === peakVal || v === lowVal ? 4 : 0)),
                        pointBackgroundColor: values.map(v => (v === peakVal ? '#008560' : v === lowVal ? '#D55E00' : '#0072B2')),
                        pointHoverRadius: 5,
                        fill: false,
                        tension: 0.25
                    },
                    {
                        label: `Period Average ($${Math.round(meanVal / 1000)}k)`,
                        data: values.map(() => meanVal),
                        borderColor: '#B45309',
                        borderWidth: 1.5,
                        borderDash: [5, 4],
                        pointRadius: 0,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1.6,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        align: 'end',
                        labels: {
                            boxWidth: 12,
                            color: '#334155',
                            font: { size: 11, weight: '600' }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `${ctx.dataset.label}: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(ctx.raw)}`
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        grid: { display: false },
                        border: { color: '#CBD5E1' },
                        ticks: {
                            maxTicksLimit: 6,
                            maxRotation: 0,
                            color: '#475569',
                            font: { size: 10 }
                        }
                    },
                    y: {
                        beginAtZero: false,
                        border: { display: false },
                        ticks: {
                            color: '#475569',
                            callback: (val) => '$' + Math.round(val / 1000) + 'k'
                        },
                        grid: {
                            color: '#E2E8F0'
                        }
                    }
                }
            }
        });
    }

    // 2. Decomposition Chart
    // Since we don't have the decomposed components in the JSON, we retain the scientific image.
    const decompCanvas = document.getElementById('chart-decomposition');
    if (decompCanvas) {
        decompCanvas.style.display = 'none';
        const fallback = decompCanvas.nextElementSibling;
        if (fallback && fallback.classList.contains('no-js-chart')) {
            fallback.style.display = 'block';
        }
    }
});

function showFallbacks() {
    document.querySelectorAll('canvas').forEach(c => c.style.display = 'none');
    document.querySelectorAll('.no-js-chart').forEach(d => d.style.display = 'block');
}
