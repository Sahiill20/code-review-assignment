
        let allReports = []; 
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.js,.py,.cpp,.java,.html,.css,.ts';
        
        const uploadWrapper = document.querySelector('.upload-btn-wrapper');
        const sendBtn = document.querySelector('.send-btn');
        const historyGrid = document.querySelector('.history-grid');
        const inputField = document.querySelector('.text-input');

        uploadWrapper.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                inputField.value = `📄 Selected: ${fileInput.files[0].name}`;
            }
        });

        sendBtn.addEventListener('click', async () => {
            if (!fileInput.files[0]) {
                alert("Please select a file first!");
                return;
            }

            inputField.value = "Thinking....";
            sendBtn.disabled = true;
            sendBtn.style.opacity = "0.5";

            const formData = new FormData();
            formData.append('codeFile', fileInput.files[0]);

            try {
                const response = await fetch('/api/analyze', { method: 'POST', body: formData });
                const data = await response.json();

                if (data.error) throw new Error(data.error);

                allReports.unshift(data);
                viewReport(data._id);
                loadHistory(); 
                inputField.value = "";

            } catch (err) {
                alert("Error: " + err.message);
                inputField.value = ""; 
            } finally {
                sendBtn.disabled = false;
                sendBtn.style.opacity = "1";
            }
        });

        async function loadHistory() {
            try {
                const res = await fetch('/api/history');
                allReports = await res.json();

                historyGrid.innerHTML = ''; 

                allReports.forEach(report => {
                    const card = document.createElement('div');
                    card.className = 'history-card';
                    card.onclick = () => viewReport(report._id);
                    card.innerHTML = `
                        <span class="file-name">${report.filename}</span>
                        <span class="file-date">${new Date(report.createdAt).toLocaleDateString()}</span>
                        <span class="score-badge ${report.score >= 7 ? 'score-good' : 'score-bad'}">
                            Score: ${report.score}/10
                        </span>
                        <p style="font-size: 0.9rem; color: #64748b; margin-top: 10px;">
                            Click to view report...
                        </p>
                    `;
                    historyGrid.appendChild(card);
                });
            } catch (err) { console.error(err); }
        }

        function viewReport(id) {
            const report = allReports.find(r => r._id === id);
            if (!report) return;
            document.getElementById('modalTitle').innerText = `Report: ${report.filename}`;
            document.getElementById('modalBody').innerHTML = marked.parse(report.aiResponse);
            document.getElementById('reportModal').style.display = 'flex';
        }

        function closeModal() {
            document.getElementById('reportModal').style.display = 'none';
        }

     
        window.onclick = function(event) {
            if (event.target === document.getElementById('reportModal')) closeModal();
        }

        loadHistory();