function renderAdminDashboard() {
    const kpiFilms = document.getElementById('kpi-total-films');
    const kpiDirectors = document.getElementById('kpi-total-directors');
    const kpiRating = document.getElementById('kpi-avg-rating');

    if (!kpiFilms) return;

    kpiFilms.innerText = films.length;

    const uniqueDirectors = [...new Set(films.map(f => f.director))];
    kpiDirectors.innerText = uniqueDirectors.length;

    if (films.length > 0) {
        const totalAvg = films.reduce((sum, f) => sum + getAverageRating(f.id), 0);
        const finalAvg = (totalAvg / films.length).toFixed(1);
        kpiRating.innerText = `${finalAvg} / 10`;
    } else {
        kpiRating.innerText = "0 / 10";
    }

    const ctx = document.getElementById('myChart');
    if (ctx) {
        if (window.adminChart) {
            window.adminChart.destroy();
        }

        const genreCounts = {};
        films.forEach(f => {
            genreCounts[f.genre] = (genreCounts[f.genre] || 0) + 1;
        });

        const labels = Object.keys(genreCounts);
        const data = Object.values(genreCounts);

        window.adminChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Films par Genre (Local)',
                    data: data,
                    backgroundColor: 'rgba(59, 130, 246, 0.5)',
                    borderColor: 'rgb(59, 130, 246)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 }
                    }
                }
            }
        });
    }
}
