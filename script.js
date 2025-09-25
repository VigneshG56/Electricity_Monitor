$(document).ready(function() {
    let electricityData = null;
    let hourlyChart = null;
    let weeklyChart = null;

    // Chart configurations
    const chartConfigs = {
        hourly: {
            chart: {
                type: 'area',
                backgroundColor: 'transparent',
                height: 400,
                style: {
                    fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
                }
            },
            title: {
                text: null
            },
            xAxis: {
                categories: [],
                gridLineWidth: 1,
                gridLineColor: '#f0f0f0',
                lineColor: '#ccd6eb',
                tickColor: '#ccd6eb'
            },
            yAxis: {
                title: {
                    text: 'Electricity Usage (kWh)',
                    style: {
                        color: '#666',
                        fontWeight: '600'
                    }
                },
                gridLineColor: '#f0f0f0',
                lineColor: '#ccd6eb'
            },
            plotOptions: {
                area: {
                    fillColor: {
                        linearGradient: {
                            x1: 0,
                            y1: 0,
                            x2: 0,
                            y2: 1
                        },
                        stops: [
                            [0, 'rgba(102, 126, 234, 0.8)'],
                            [1, 'rgba(102, 126, 234, 0.1)']
                        ]
                    },
                    marker: {
                        radius: 4,
                        fillColor: '#667eea',
                        lineColor: '#ffffff',
                        lineWidth: 2
                    },
                    lineWidth: 3,
                    lineColor: '#667eea'
                },
                line: {
                    marker: {
                        radius: 4,
                        fillColor: '#667eea',
                        lineColor: '#ffffff',
                        lineWidth: 2
                    },
                    lineWidth: 3,
                    lineColor: '#667eea'
                },
                column: {
                    color: {
                        linearGradient: {
                            x1: 0,
                            y1: 0,
                            x2: 0,
                            y2: 1
                        },
                        stops: [
                            [0, '#667eea'],
                            [1, '#764ba2']
                        ]
                    },
                    borderRadius: 4
                },
                spline: {
                    marker: {
                        radius: 4,
                        fillColor: '#667eea',
                        lineColor: '#ffffff',
                        lineWidth: 2
                    },
                    lineWidth: 3,
                    lineColor: '#667eea'
                }
            },
            tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderWidth: 0,
                shadow: true,
                style: {
                    fontSize: '14px'
                },
                formatter: function() {
                    return '<b>' + this.x + '</b><br/>' +
                           'Usage: <b>' + this.y + ' kWh</b>';
                }
            },
            legend: {
                enabled: false
            },
            credits: {
                enabled: false
            },
            series: [{
                name: 'Electricity Usage',
                data: []
            }]
        },
        weekly: {
            chart: {
                type: 'column',
                backgroundColor: 'transparent',
                height: 400,
                style: {
                    fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
                }
            },
            title: {
                text: null
            },
            xAxis: {
                categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                gridLineWidth: 1,
                gridLineColor: '#f0f0f0',
                lineColor: '#ccd6eb',
                tickColor: '#ccd6eb'
            },
            yAxis: {
                title: {
                    text: 'Daily Usage (kWh)',
                    style: {
                        color: '#666',
                        fontWeight: '600'
                    }
                },
                gridLineColor: '#f0f0f0',
                lineColor: '#ccd6eb'
            },
            plotOptions: {
                column: {
                    borderRadius: 4,
                    pointPadding: 0.1,
                    groupPadding: 0.15
                },
                bar: {
                    borderRadius: 4,
                    pointPadding: 0.1,
                    groupPadding: 0.15
                },
                line: {
                    marker: {
                        radius: 4,
                        lineWidth: 2
                    },
                    lineWidth: 3
                },
                area: {
                    marker: {
                        radius: 4,
                        lineWidth: 2
                    },
                    lineWidth: 3
                }
            },
            tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderWidth: 0,
                shadow: true,
                style: {
                    fontSize: '14px'
                },
                formatter: function() {
                    return '<b>' + this.x + '</b><br/>' +
                           this.series.name + ': <b>' + this.y + ' kWh</b>';
                }
            },
            legend: {
                align: 'right',
                verticalAlign: 'top',
                floating: true,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                borderRadius: 5,
                shadow: true
            },
            credits: {
                enabled: false
            },
            series: [
                {
                    name: 'This Week',
                    data: [],
                    color: {
                        linearGradient: {
                            x1: 0,
                            y1: 0,
                            x2: 0,
                            y2: 1
                        },
                        stops: [
                            [0, '#667eea'],
                            [1, '#764ba2']
                        ]
                    }
                },
                {
                    name: 'Last Week',
                    data: [],
                    color: {
                        linearGradient: {
                            x1: 0,
                            y1: 0,
                            x2: 0,
                            y2: 1
                        },
                        stops: [
                            [0, '#f093fb'],
                            [1, '#f5576c']
                        ]
                    }
                }
            ]
        }
    };

    // Initialize dashboard
    function initializeDashboard() {
        showLoadingOverlay(true);
        loadElectricityData();
    }

    // Show/hide loading overlay
    function showLoadingOverlay(show) {
        if (show) {
            $('#loadingOverlay').show();
        } else {
            $('#loadingOverlay').fadeOut(500);
        }
    }

    // Load electricity data from JSON
    function loadElectricityData() {
        $.ajax({
            url: 'usage.json',
            method: 'GET',
            dataType: 'json',
            timeout: 10000,
            success: function(data) {
                electricityData = data;
                updateDashboard();
                showLoadingOverlay(false);
            },
            error: function(xhr, status, error) {
                console.error('Failed to load electricity data:', error);
                showError('Failed to load data. Please check if usage.json exists and try again.');
                showLoadingOverlay(false);
            }
        });
    }

    // Update entire dashboard
    function updateDashboard() {
        if (!electricityData) return;

        updateStats();
        createHourlyChart();
        createWeeklyChart();
    }

    // Update statistics cards
    function updateStats() {
        const { todayTotal, hourlyUsage, weeklyComparison } = electricityData;

        // Total units consumed today
        $('#totalUnits .loading').parent().html(todayTotal.toFixed(2));

        // Average hourly usage
        const avgUsage = hourlyUsage.reduce((sum, val) => sum + val, 0) / hourlyUsage.length;
        $('#avgUsage .loading').parent().html(avgUsage.toFixed(2));

        // Peak usage today
        const peakUsage = Math.max(...hourlyUsage);
        $('#peakUsage .loading').parent().html(peakUsage.toFixed(2));
    }

    // Create hourly consumption chart
    function createHourlyChart() {
        const hours = Array.from({length: 24}, (_, i) => {
            const hour = i;
            return hour < 12 ? (hour === 0 ? '12 AM' : hour + ' AM') : 
                   (hour === 12 ? '12 PM' : (hour - 12) + ' PM');
        });

        const config = $.extend(true, {}, chartConfigs.hourly);
        config.xAxis.categories = hours;
        config.series[0].data = electricityData.hourlyUsage;

        try {
            hourlyChart = Highcharts.chart('hourlyChart', config);
            $('#hourlyChartError').hide();
            $('#hourlyChart').show();
        } catch (error) {
            console.error('Failed to create hourly chart:', error);
            showChartError('hourlyChartError');
        }
    }

    // Create weekly comparison chart
    function createWeeklyChart() {
        const config = $.extend(true, {}, chartConfigs.weekly);
        config.series[0].data = electricityData.weeklyComparison.thisWeek;
        config.series[1].data = electricityData.weeklyComparison.lastWeek;

        try {
            weeklyChart = Highcharts.chart('weeklyChart', config);
            $('#weeklyChartError').hide();
            $('#weeklyChart').show();
        } catch (error) {
            console.error('Failed to create weekly chart:', error);
            showChartError('weeklyChartError');
        }
    }

    // Show chart error
    function showChartError(errorElementId) {
        $('#' + errorElementId).show();
        $('#' + errorElementId.replace('Error', '')).hide();
    }

    // Show general error message
    function showError(message) {
        const errorHtml = `
            <div style="text-align: center; padding: 40px; color: #e74c3c; font-size: 1.1rem;">
                <span style="font-size: 2rem;">⚠️</span><br>
                <strong>Error Loading Dashboard</strong><br>
                ${message}
            </div>
        `;
        $('.stats-section').html(errorHtml);
        $('.charts-section').html(errorHtml);
    }

    // Change chart type for hourly chart
    function changeHourlyChartType(newType) {
        if (!hourlyChart || !electricityData) return;

        const config = $.extend(true, {}, chartConfigs.hourly);
        config.chart.type = newType;
        config.series[0].data = electricityData.hourlyUsage;

        const hours = Array.from({length: 24}, (_, i) => {
            const hour = i;
            return hour < 12 ? (hour === 0 ? '12 AM' : hour + ' AM') : 
                   (hour === 12 ? '12 PM' : (hour - 12) + ' PM');
        });
        config.xAxis.categories = hours;

        try {
            hourlyChart.destroy();
            hourlyChart = Highcharts.chart('hourlyChart', config);
        } catch (error) {
            console.error('Failed to change hourly chart type:', error);
        }
    }

    // Change chart type for weekly chart
    function changeWeeklyChartType(newType) {
        if (!weeklyChart || !electricityData) return;

        const config = $.extend(true, {}, chartConfigs.weekly);
        config.chart.type = newType;
        config.series[0].data = electricityData.weeklyComparison.thisWeek;
        config.series[1].data = electricityData.weeklyComparison.lastWeek;

        try {
            weeklyChart.destroy();
            weeklyChart = Highcharts.chart('weeklyChart', config);
        } catch (error) {
            console.error('Failed to change weekly chart type:', error);
        }
    }

    // Event handlers
    $('#refreshData').click(function() {
        $(this).find('span').addClass('fa-spin');
        loadElectricityData();
        setTimeout(() => {
            $(this).find('span').removeClass('fa-spin');
        }, 1000);
    });

    $('#hourlyChartType').change(function() {
        changeHourlyChartType($(this).val());
    });

    $('#weeklyChartType').change(function() {
        changeWeeklyChartType($(this).val());
    });

    // Initialize dashboard on page load
    initializeDashboard();

    // Auto refresh every 5 minutes (optional)
    setInterval(function() {
        loadElectricityData();
    }, 300000); // 5 minutes
});