const loginForm = document.getElementById('loginForm');
const message = document.getElementById('message');

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const loginDetails = {
        email: email,
        password: password
    };

    axios.post('/api/auth/login', loginDetails)

        .then((response) => {

            console.log(response.data);

            alert(response.data.message);

            message.style.color = 'green';
            message.textContent = response.data.message;
       localStorage.setItem('token', response.data.token);
         window.location.href = '/expenses';

        })

        .catch((error) => {

            console.log(error);

            message.style.color = 'red';

            message.textContent =
                error.response?.data?.message ||
                'Could not connect to the server.';

        });
});