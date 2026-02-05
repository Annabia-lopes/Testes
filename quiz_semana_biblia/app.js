// Quiz Semana da Bíblia - App
class QuizApp {
    constructor() {
        this.teams = [];
        this.currentRound = 0; // Rodada atual (0, 1, 2...)
        this.currentTeamIndex = 0;
        this.selectedAnswer = null;
        this.settings = {
            scale: 100,
            timePerQuestion: 60,
            isFullscreen: false
        };
        this.questionTimer = null;
        this.timeRemaining = 0;
        this.previousScreen = 'home'; // Rastrear a tela anterior
        
        this.init();
    }

    init() {
        this.homeScreen = document.getElementById('home-screen');
        this.loadingScreen = document.getElementById('loading-screen');
        this.teamSelectionScreen = document.getElementById('team-selection-screen');
        this.teamTransitionScreen = document.getElementById('team-transition-screen');
        this.quizScreen = document.getElementById('quiz-screen');
        this.resultScreen = document.getElementById('result-screen');
        this.settingsScreen = document.getElementById('settings-screen');
        
        this.numTeamsInput = document.getElementById('num-teams');
        this.teamNamesContainer = document.getElementById('team-names');
        this.startQuizBtn = document.getElementById('start-quiz');
        
        this.transitionTeamNameEl = document.getElementById('transition-team-name');
        this.transitionTimerEl = document.getElementById('transition-timer');
        
        this.currentTeamEl = document.getElementById('current-team');
        this.questionNumberEl = document.getElementById('question-number');
        this.difficultyEl = document.getElementById('question-difficulty');
        this.teamScoreEl = document.getElementById('team-score');
        this.timerDisplayEl = document.getElementById('timer-display');
        this.questionTextEl = document.getElementById('question-text');
        this.optionsEl = document.getElementById('options');
        this.nextQuestionBtn = document.getElementById('next-question');
        
        this.rankingEl = document.getElementById('ranking');
        this.restartBtn = document.getElementById('restart');
        
        this.settingsBtn = document.getElementById('settings-btn');
        this.closeSettingsBtn = document.getElementById('close-settings');
        this.saveSettingsBtn = document.getElementById('save-settings');
        this.beginBtn = document.getElementById('begin-btn');
        
        this.setupEventListeners();
        this.loadSettings();
        
        if (!document.querySelector('.screen.active')) {
            this.showScreen('home');
        }
    }

    setupEventListeners() {
        this.beginBtn.addEventListener('click', () => this.startLoading());
        this.numTeamsInput.addEventListener('change', () => this.updateTeamInputs());
        this.startQuizBtn.addEventListener('click', () => this.startQuiz());
        this.nextQuestionBtn.addEventListener('click', () => this.nextQuestion());
        this.restartBtn.addEventListener('click', () => this.restart());
        
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.closeSettingsBtn.addEventListener('click', () => this.closeSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        
        // Configurações de escala
        document.querySelectorAll('[data-scale]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('[data-scale]').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.settings.scale = parseInt(e.target.dataset.scale);
                document.getElementById('scale-display').textContent = this.settings.scale + '%';
                this.applySettings();
            });
        });
        
        // Configurações de tempo
        document.querySelectorAll('[data-time]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('[data-time]').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.settings.timePerQuestion = parseInt(e.target.dataset.time);
            });
        });
        
        // Modo de exibição
        document.getElementById('fullscreen-mode').addEventListener('click', () => {
            document.querySelectorAll('#windowed-mode, #fullscreen-mode').forEach(b => b.classList.remove('active'));
            document.getElementById('fullscreen-mode').classList.add('active');
            this.settings.isFullscreen = true;
        });
        
        document.getElementById('windowed-mode').addEventListener('click', () => {
            document.querySelectorAll('#windowed-mode, #fullscreen-mode').forEach(b => b.classList.remove('active'));
            document.getElementById('windowed-mode').classList.add('active');
            this.settings.isFullscreen = false;
        });
    }

    loadSettings() {
        const saved = localStorage.getItem('quizSettings');
        if (saved) {
            this.settings = JSON.parse(saved);
            // Atualizar UI
            document.querySelectorAll('[data-scale]').forEach(btn => {
                if (parseInt(btn.dataset.scale) === this.settings.scale) {
                    btn.classList.add('active');
                    document.getElementById('scale-display').textContent = this.settings.scale + '%';
                } else {
                    btn.classList.remove('active');
                }
            });
            
            document.querySelectorAll('[data-time]').forEach(btn => {
                if (parseInt(btn.dataset.time) === this.settings.timePerQuestion) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            if (this.settings.isFullscreen) {
                document.getElementById('fullscreen-mode').classList.add('active');
                document.getElementById('windowed-mode').classList.remove('active');
            }
            
            this.applySettings();
        }
    }

    applySettings() {
        const wrapper = document.getElementById('zoom-wrapper');
        if (wrapper) {
            wrapper.style.setProperty('--app-scale', this.settings.scale / 100);
        }
        
        if (this.settings.isFullscreen && document.documentElement.requestFullscreen) {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(() => {});
            }
        } else if (!this.settings.isFullscreen && document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
        }
    }

    saveSettings() {
        localStorage.setItem('quizSettings', JSON.stringify(this.settings));
        this.applySettings();
        this.closeSettings();
    }

    openSettings() {
        const screens = ['loading', 'team-selection', 'quiz', 'result', 'team-transition', 'home'];
        this.previousScreen = 'home';
        
        for (const screen of screens) {
            if (document.getElementById(screen + '-screen').classList.contains('active')) {
                this.previousScreen = screen;
                break;
            }
        }
        
        this.showScreen('settings');
    }

    closeSettings() {
        this.showScreen(this.previousScreen);
    }

    async startLoading() {
        this.showScreen('loading');
        const progressBar = document.getElementById('loading-progress');
        let progress = 0;
        
        const interval = setInterval(() => {
            progress += 5;
            progressBar.style.width = progress + '%';
            
            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => this.showScreen('team-selection'), 500);
            }
        }, 50);
    }

    showScreen(screenName) {
        const allScreens = document.querySelectorAll('.screen');
        allScreens.forEach(screen => screen.classList.remove('active'));
        
        const targetScreen = document.getElementById(screenName + '-screen');
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    }

    updateTeamInputs() {
        const numTeams = Math.min(Math.max(2, parseInt(this.numTeamsInput.value)), 4);
        this.numTeamsInput.value = numTeams;
        
        this.teamNamesContainer.innerHTML = '';
        
        for (let i = 0; i < numTeams; i++) {
            const isChildren = i === numTeams - 1;
            const div = document.createElement('div');
            div.className = 'team-input' + (isChildren ? ' children' : '');
            
            const label = document.createElement('label');
            label.textContent = isChildren ? '👶 Equipe de Crianças:' : `Equipe ${i + 1}:`;
            
            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = isChildren ? 'Equipe de Crianças' : `Equipe ${i + 1}`;
            input.dataset.teamIndex = i;
            input.required = true;
            
            div.appendChild(label);
            div.appendChild(input);
            this.teamNamesContainer.appendChild(div);
        }
        
        this.startQuizBtn.disabled = false;
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    startQuiz() {
        const inputs = this.teamNamesContainer.querySelectorAll('input');
        const numTeams = inputs.length;
        
        this.teams = [];
        inputs.forEach((input, index) => {
            const isChildren = index === numTeams - 1;
            this.teams.push({
                name: input.value || input.placeholder,
                score: 0,
                isChildren: isChildren,
                questions: []
            });
        });
        
        this.distributeQuestions();
        this.currentRound = 0;
        this.currentTeamIndex = 0;
        
        this.showTeamTransition();
    }

    distributeQuestions() {
        // --- LÓGICA DE CRIANÇAS (Mantém fixo: 12 perguntas) ---
        const childrenEasy = this.shuffleArray(QUESTIONS.children.filter(q => q.difficulty === 'easy'));
        const childrenMedium = this.shuffleArray(QUESTIONS.children.filter(q => q.difficulty === 'medium'));
        const childrenHard = this.shuffleArray(QUESTIONS.children.filter(q => q.difficulty === 'hard'));
        
        this.teams.forEach(team => {
            if (team.isChildren) {
                team.questions = [
                    ...childrenEasy.slice(0, 4),
                    ...childrenMedium.slice(0, 4),
                    ...childrenHard.slice(0, 4)
                ];
                team.questions = this.shuffleArray(team.questions);
            }
        });

        // --- LÓGICA DE ADULTOS (Distribui TUDO o que sobra) ---
        const adultTeams = this.teams.filter(t => !t.isChildren);
        
        if (adultTeams.length > 0) {
            // Pega TODAS as perguntas de adultos e embaralha por dificuldade
            const adultEasy = this.shuffleArray(QUESTIONS.adults.filter(q => q.difficulty === 'easy'));
            const adultMedium = this.shuffleArray(QUESTIONS.adults.filter(q => q.difficulty === 'medium'));
            const adultHard = this.shuffleArray(QUESTIONS.adults.filter(q => q.difficulty === 'hard'));
            
            // Junta tudo num "baralho" só, mantendo equilíbrio se possível
            // Mas para garantir uso total, vamos distribuir por dificuldade primeiro
            const allAdultQuestions = [...adultEasy, ...adultMedium, ...adultHard];
            
            // Distribui como cartas de baralho (Round-Robin) para garantir equilíbrio numérico
            allAdultQuestions.forEach((q, index) => {
                const teamIndex = index % adultTeams.length;
                adultTeams[teamIndex].questions.push(q);
            });

            // Embaralha o "monte" de cada equipe para não ficar (Tudo Fácil -> Tudo Médio -> Tudo Difícil)
            adultTeams.forEach(t => {
                t.questions = this.shuffleArray(t.questions);
            });
        }
    }

    showTeamTransition() {
        const team = this.teams[this.currentTeamIndex];
        this.transitionTeamNameEl.textContent = team.name;
        this.showScreen('team-transition');
        
        let countdown = 3;
        this.transitionTimerEl.textContent = countdown;
        
        const interval = setInterval(() => {
            countdown--;
            if (countdown > 0) {
                this.transitionTimerEl.textContent = countdown;
            } else {
                clearInterval(interval);
                this.showScreen('quiz');
                this.showQuestion();
            }
        }, 1000);
    }

    showQuestion() {
        const team = this.teams[this.currentTeamIndex];
        const question = team.questions[this.currentRound];
        
        this.currentTeamEl.textContent = `Equipe: ${team.name}`;
        
        // Atualiza contador baseado no total de perguntas DAQUELA equipe
        this.questionNumberEl.textContent = `Pergunta ${this.currentRound + 1}/${team.questions.length}`;
        
        this.teamScoreEl.textContent = `Pontos: ${team.score}`;
        this.questionTextEl.textContent = question.question;
        
        // Exibição da Dificuldade
        let difficultyText = '';
        let points = 0;
        
        if (question.difficulty === 'easy') {
            difficultyText = 'Fácil (20 pts)';
            points = 20;
        } else if (question.difficulty === 'medium') {
            difficultyText = 'Médio (30 pts)';
            points = 30;
        } else if (question.difficulty === 'hard') {
            difficultyText = 'Difícil (40 pts)';
            points = 40;
        }
        
        this.difficultyEl.textContent = `Nível: ${difficultyText}`;
        this.difficultyEl.className = 'difficulty-badge ' + question.difficulty;
        
        this.optionsEl.innerHTML = '';
        ['A', 'B', 'C', 'D'].forEach(option => {
            const btn = document.createElement('button');
            btn.className = 'option';
            btn.textContent = `${option}) ${question[option]}`;
            btn.addEventListener('click', () => this.selectAnswer(option, btn, points));
            this.optionsEl.appendChild(btn);
        });
        
        this.nextQuestionBtn.disabled = true;
        this.selectedAnswer = null;
        
        if (this.settings.timePerQuestion > 0) {
            this.startQuestionTimer();
        } else {
            this.timerDisplayEl.textContent = '';
        }
    }

    startQuestionTimer() {
        this.timeRemaining = this.settings.timePerQuestion;
        this.timerDisplayEl.textContent = this.timeRemaining + 's';
        
        if (this.questionTimer) clearInterval(this.questionTimer);
        
        this.questionTimer = setInterval(() => {
            this.timeRemaining--;
            this.timerDisplayEl.textContent = this.timeRemaining + 's';
            
            if (this.timeRemaining <= 0) {
                clearInterval(this.questionTimer);
                if (this.selectedAnswer === null) {
                    this.nextQuestionBtn.disabled = false;
                    const allOptions = this.optionsEl.querySelectorAll('.option');
                    allOptions.forEach(btn => btn.disabled = true);
                }
            }
        }, 1000);
    }

    selectAnswer(option, btnElement, pointsValue) {
        if (this.selectedAnswer !== null) return;
        
        const team = this.teams[this.currentTeamIndex];
        const question = team.questions[this.currentRound];
        const isCorrect = option === question.correctAnswer;
        
        this.selectedAnswer = option;
        
        const allOptions = this.optionsEl.querySelectorAll('.option');
        allOptions.forEach(btn => btn.disabled = true);
        
        allOptions.forEach(btn => {
            const btnOption = btn.textContent[0];
            if (btnOption === question.correctAnswer) {
                btn.classList.add('correct');
            }
        });
        
        if (isCorrect) {
            btnElement.classList.add('correct');
            team.score += pointsValue;
            this.teamScoreEl.textContent = `Pontos: ${team.score}`;
        } else {
            btnElement.classList.add('incorrect');
        }
        
        this.nextQuestionBtn.disabled = false;
        
        if (this.questionTimer) clearInterval(this.questionTimer);
    }

    nextQuestion() {
        let attempts = 0;
        let foundNextTeam = false;
        
        // Loop para encontrar a próxima equipe que AINDA tem perguntas
        // Isso permite "pular" as crianças quando as perguntas delas acabarem
        while (attempts < this.teams.length) {
            // Passa para próxima equipe
            this.currentTeamIndex++;
            
            // Se chegou ao fim da lista de equipes, volta para a primeira e avança a rodada
            if (this.currentTeamIndex >= this.teams.length) {
                this.currentTeamIndex = 0;
                this.currentRound++;
            }
            
            const team = this.teams[this.currentTeamIndex];
            
            // Verifica se essa equipe tem uma pergunta para a rodada atual
            if (team.questions[this.currentRound]) {
                foundNextTeam = true;
                break; // Encontrou! Para o loop.
            }
            
            attempts++;
        }
        
        if (foundNextTeam) {
            this.showTeamTransition();
        } else {
            // Nenhuma equipe tem mais perguntas -> Fim do Jogo
            this.showResults();
        }
    }

    showResults() {
        this.showScreen('result');
        const sorted = [...this.teams].sort((a, b) => b.score - a.score);
        
        this.rankingEl.innerHTML = '';
        sorted.forEach((team, index) => {
            const medal = ['🥇', '🥈', '🥉'][index] || '🎖️';
            const div = document.createElement('div');
            div.className = 'ranking-item';
            div.innerHTML = `
                <div class="ranking-position">${medal} ${index + 1}º</div>
                <div class="ranking-name">${team.name}</div>
                <div class="ranking-score">${team.score} pontos</div>
            `;
            this.rankingEl.appendChild(div);
        });
    }

    restart() {
        this.teams = [];
        this.currentRound = 0;
        this.currentTeamIndex = 0;
        this.selectedAnswer = null;
        this.previousScreen = 'home';
        this.showScreen('home');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new QuizApp();
});