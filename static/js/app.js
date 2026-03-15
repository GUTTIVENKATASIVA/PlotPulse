document.addEventListener('DOMContentLoaded', () => {
    
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar:not(.solid)');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Modal logic
    const modal = document.getElementById('plot-modal');
    const closeBtn = document.querySelector('.close-btn');

    if (closeBtn && modal) {
        closeBtn.onclick = () => {
            modal.classList.remove('show');
            setTimeout(() => { modal.style.display = 'none'; }, 300);
        }

        window.onclick = (event) => {
            if (event.target == modal) {
                modal.classList.remove('show');
                setTimeout(() => { modal.style.display = 'none'; }, 300);
            }
        }
    }

    // Check which page we are on
    const plotGrid = document.getElementById('plot-grid');
    const adminTableBody = document.getElementById('admin-table-body');

    if (plotGrid) {
        // Public Index Page Logic
        initPublicPage();
        // Poll for updates every 10 seconds to show real-time changes
        setInterval(fetchAndRenderPlots, 10000);
    } else if (adminTableBody) {
        // Admin Page Logic
        initAdminPage();
    }

    async function fetchPlots() {
        try {
            const response = await fetch('/api/plots');
            if (!response.ok) throw new Error('Network response was not ok');
            return await response.json();
        } catch (error) {
            console.error('Failed to fetch plots:', error);
            return [];
        }
    }

    /* ---------------- Public Page Logic ---------------- */
    let currentPlotsData = [];

    async function initPublicPage() {
        await fetchAndRenderPlots();
    }

    async function fetchAndRenderPlots() {
        const plots = await fetchPlots();
        currentPlotsData = plots;
        renderPublicGrid(plots);
    }

    function formatStatusClass(status) {
        return status.toLowerCase().replace(/ /g, '-');
    }

    function renderPublicGrid(plots) {
        plotGrid.innerHTML = '';
        
        // Group by row (A, B, C, D) mostly to ensure stable render order
        plots.sort((a, b) => a.id - b.id);

        plots.forEach(plot => {
            const statusClass = formatStatusClass(plot.status);
            
            const card = document.createElement('div');
            card.className = `plot-card ${statusClass}`;
            card.innerHTML = `
                <div class="plot-indicator ${statusClass}"></div>
                <div class="plot-number">${plot.number}</div>
            `;
            
            card.onclick = () => openPlotModal(plot);
            plotGrid.appendChild(card);
        });
    }

    function openPlotModal(plot) {
        const titleEl = document.getElementById('modal-plot-number');
        const statusEl = document.getElementById('modal-plot-status');
        const sizeEl = document.getElementById('modal-plot-size');
        const priceEl = document.getElementById('modal-plot-price');
        const descEl = document.getElementById('modal-plot-desc');
        const btnEl = document.querySelector('.modal-cta .btn');

        titleEl.textContent = `Plot ${plot.number}`;
        statusEl.textContent = plot.status;
        statusEl.className = `status-badge ${formatStatusClass(plot.status)}`;
        
        // Obscure price if not available or if hidden by admin
        if (plot.hide_details) {
            sizeEl.textContent = 'Hidden by Admin';
            priceEl.textContent = 'Hidden by Admin';
        } else if (plot.status === 'Available') {
            sizeEl.textContent = plot.size;
            priceEl.textContent = plot.price;
        } else {
            sizeEl.textContent = plot.size;
            priceEl.textContent = 'Disclosed upon request';
        }

        // Button behavior based strictly on status
        if (plot.status === 'Available') {
            btnEl.textContent = 'Enquire Now';
            btnEl.disabled = false;
            btnEl.style.opacity = '1';
        } else {
            btnEl.disabled = true;
            btnEl.style.opacity = '0.7';
            if(plot.status === 'Sold') {
                btnEl.textContent = 'Sold Out';
            } else if (plot.status === 'Reserved') {
                btnEl.textContent = 'Join Waitlist';
            } else {
                btnEl.textContent = 'Not Available';
            }
        }
        
        descEl.textContent = plot.description || 'Premium residential plot.';

        modal.style.display = 'flex';
        // tiny delay to allow display flex to apply before opacity transition
        setTimeout(() => modal.classList.add('show'), 10);
    }


    /* ---------------- Admin Page Logic ---------------- */
    
    async function initAdminPage() {
        const plots = await fetchPlots();
        renderAdminTable(plots);
    }

    function renderAdminTable(plots) {
        adminTableBody.innerHTML = '';
        plots.sort((a, b) => a.id - b.id);
        
        const statusOptions = ['Available', 'Reserved', 'Sold', 'Not for Sale'];

        plots.forEach(plot => {
            const tr = document.createElement('tr');
            tr.id = `row-${plot.id}`;
            
            // Status Select Options
            const optionsHtml = statusOptions.map(opt => 
                `<option value="${opt}" ${plot.status === opt ? 'selected' : ''}>${opt}</option>`
            ).join('');

            tr.innerHTML = `
                <td><strong>${plot.number}</strong></td>
                <td><input type="text" id="size-${plot.id}" value="${plot.size}"></td>
                <td><input type="text" id="price-${plot.id}" value="${plot.price}"></td>
                <td>
                    <select id="status-${plot.id}">
                        ${optionsHtml}
                    </select>
                </td>
                <td>
                    <input type="checkbox" id="hide-${plot.id}" ${plot.hide_details ? 'checked' : ''}>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-primary btn-sm" onclick="updatePlot(${plot.id})">Save</button>
                        <button class="btn btn-danger btn-sm" onclick="deletePlot(${plot.id})">Delete</button>
                    </div>
                </td>
            `;
            adminTableBody.appendChild(tr);
        });

        // Expose updatePlot to window so inline onclick can access it
        window.updatePlot = async function(id) {
            const saveBtn = document.querySelector(`#row-${id} .btn`);
            const originalText = saveBtn.textContent;
            
            const size = document.getElementById(`size-${id}`).value;
            const price = document.getElementById(`price-${id}`).value;
            const status = document.getElementById(`status-${id}`).value;
            const hide_details = document.getElementById(`hide-${id}`).checked ? 1 : 0;

            try {
                saveBtn.textContent = '...';
                const response = await fetch(`/api/plots/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ size, price, status, hide_details })
                });

                if (response.ok) {
                    saveBtn.textContent = 'Saved!';
                    saveBtn.style.backgroundColor = 'var(--status-available)';
                    saveBtn.style.color = 'white';
                    
                    setTimeout(() => {
                        saveBtn.textContent = originalText;
                        saveBtn.style.backgroundColor = '';
                        saveBtn.style.color = '';
                    }, 2000);
                } else {
                    alert('Failed to update plot. Are you logged in?');
                    saveBtn.textContent = originalText;
                }
            } catch (err) {
                console.error(err);
                alert('Error updating plot.');
                saveBtn.textContent = originalText;
            }
        };

        window.deletePlot = async function(id) {
            if (!confirm("Are you sure you want to delete this plot?")) return;
            
            try {
                const response = await fetch(`/api/plots/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    initAdminPage(); // Reload table
                } else {
                    alert('Failed to delete plot.');
                }
            } catch (err) {
                console.error(err);
                alert('Error deleting plot.');
            }
        };

        // Add Plot Form Handler
        const addPlotForm = document.getElementById('add-plot-form');
        if (addPlotForm) {
            // Remove existing listener if re-rendering to avoid duplicates
            const newForm = addPlotForm.cloneNode(true);
            addPlotForm.parentNode.replaceChild(newForm, addPlotForm);
            
            newForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const number = document.getElementById('new-plot-number').value;
                const size = document.getElementById('new-plot-size').value;
                const price = document.getElementById('new-plot-price').value;
                const status = document.getElementById('new-plot-status').value;
                const hide_details = document.getElementById('new-plot-hide').checked ? 1 : 0;
                const btn = newForm.querySelector('button');
                const origText = btn.textContent;
                
                try {
                    btn.textContent = 'Adding...';
                    const response = await fetch('/api/plots', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ number, size, price, status, hide_details })
                    });
                    
                    if (response.ok) {
                        newForm.reset();
                        initAdminPage(); // Reload table
                    } else {
                        const data = await response.json();
                        alert('Failed: ' + (data.error || 'Unknown error'));
                    }
                } catch (err) {
                    console.error(err);
                    alert('Error adding plot.');
                } finally {
                    btn.textContent = origText;
                }
            });
        }
    }
});
