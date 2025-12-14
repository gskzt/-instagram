// Загрузка конфигурации
const API_URL = typeof API_BASE_URL !== 'undefined' ? API_BASE_URL : 'http://localhost:3000';

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    
    // Скрыть предыдущие сообщения
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';
    
    if (!username || !password) {
        errorMessage.textContent = 'Пожалуйста, заполните все поля';
        errorMessage.style.display = 'block';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/api/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            successMessage.textContent = 'Данные успешно сохранены!';
            successMessage.style.display = 'block';
            
            // Очистить форму через 2 секунды
            setTimeout(() => {
                document.getElementById('loginForm').reset();
                successMessage.style.display = 'none';
            }, 2000);
        } else {
            errorMessage.textContent = data.error || 'Произошла ошибка';
            errorMessage.style.display = 'block';
        }
    } catch (error) {
        errorMessage.textContent = 'Ошибка подключения к серверу';
        errorMessage.style.display = 'block';
        console.error('Error:', error);
    }
});

