// Quiz Functionality
document.addEventListener('DOMContentLoaded', () => {
    // Quiz page specific
    if (document.getElementById('answerForm')) {
        initQuiz();
    }
    
    // Results page specific
    if (document.getElementById('confetti')) {
        initConfetti();
    }
});

function initQuiz() {
    const form = document.getElementById('answerForm');
    const options = document.querySelectorAll('.option-item');
    const submitBtn = document.getElementById('submitBtn');
    const feedbackOverlay = document.getElementById('feedbackOverlay');
    const timerElement = document.getElementById('timer');
    const quitBtn = document.getElementById('quitBtn');
    
    let isSubmitting = false;
    
    // Handle option selection
    options.forEach(option => {
        option.addEventListener('click', () => {
            // Remove selected from all
            options.forEach(o => o.classList.remove('selected'));
            // Add to clicked
            option.classList.add('selected');
            
            // Find the radio input - it's a sibling in the parent wrapper
            const wrapper = option.parentElement;
            const radioInput = wrapper.querySelector('input[type="radio"]');
            
            if (radioInput) {
                radioInput.checked = true;
            }
            
            // Enable submit button
            submitBtn.disabled = false;
            submitBtn.classList.add('active');
            // Add visual feedback
            submitBtn.style.transform = 'scale(1.05)';
            setTimeout(() => {
                submitBtn.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Handle quit button
    if (quitBtn) {
        quitBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to exit this quiz? Your progress will not be saved.')) {
                window.location.href = '/quit-session';
            }
        });
    }
    
    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        
        isSubmitting = true;
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span class="spinner"></span>' + originalText;
        
        const formData = new FormData(form);
        const data = {
            questionId: formData.get('questionId'),
            optionId: formData.get('optionId')
        };
        
        try {
            const response = await fetch('/answer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            // Show feedback with enhanced styling
            showFeedback(result.correct, result.complete);
            
            // Wait then proceed
            setTimeout(() => {
                if (result.complete) {
                    window.location.href = '/results';
                } else {
                    window.location.reload();
                }
            }, 1500);
            
        } catch (error) {
            console.error('Error:', error);
            isSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
            submitBtn.innerHTML = originalText;
            alert('Error submitting answer. Please try again.');
        }
    });
    
    // Timer functionality
    if (timerElement) {
        let seconds = parseInt(timerElement.dataset.seconds);
        
        const timerInterval = setInterval(() => {
            seconds--;
            
            if (seconds <= 0) {
                clearInterval(timerInterval);
                window.location.href = '/time-expired';
                return;
            }
            
            const minutes = Math.floor(seconds / 60);
            const secs = seconds % 60;
            timerElement.textContent = `${minutes}:${String(secs).padStart(2, '0')}`;
            
            // Warning color when low on time
            if (seconds < 60) {
                timerElement.style.color = '#E74C3C';
            }
        }, 1000);
    }
}

function showFeedback(isCorrect, isComplete) {
    const overlay = document.getElementById('feedbackOverlay');
    const icon = document.getElementById('feedbackIcon');
    const title = document.getElementById('feedbackTitle');
    const message = document.getElementById('feedbackMessage');
    
    overlay.classList.remove('show');
    
    // Force reflow to restart animation
    void overlay.offsetWidth;
    
    if (isCorrect) {
        overlay.classList.add('correct');
        icon.textContent = '✓';
        icon.style.color = '#10B981';
        title.textContent = 'Perfect! 🎉';
        title.style.color = '#10B981';
        message.textContent = isComplete ? 'Quiz completed! You did great! 🌟' : 'Great job! Moving to next question...';
    } else {
        overlay.classList.remove('correct');
        icon.textContent = '○';
        icon.style.color = '#F97316';
        title.textContent = 'No worries!';
        title.style.color = '#F97316';
        message.textContent = isComplete ? 'Quiz completed!' : 'Moving to next question...';
    }
    
    overlay.classList.add('show');
}

// Confetti Animation
function initConfetti() {
    const container = document.getElementById('confetti');
    const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', '#F38181'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            createConfettiPiece(container, colors);
        }, i * 50);
    }
}

function createConfettiPiece(container, colors) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    
    // Random properties
    const left = Math.random() * 100;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const duration = 2 + Math.random() * 2;
    const delay = Math.random() * 2;
    
    confetti.style.left = `${left}%`;
    confetti.style.backgroundColor = color;
    confetti.style.animationDuration = `${duration}s`;
    confetti.style.animationDelay = `${delay}s`;
    
    container.appendChild(confetti);
    
    // Remove after animation
    setTimeout(() => {
        confetti.remove();
    }, (duration + delay) * 1000);
}

// Prevent back button
if (window.location.pathname === '/quiz') {
    history.pushState(null, null, location.href);
    window.onpopstate = function () {
        history.go(1);
    };
}