async function handleAuth() {
  const email = document.querySelector('input[type="email"]').value;
  const password = document.querySelector('input[type="password"]').value;
  const nameInput = document.querySelector('#name-field input');

  const isSignUp = !nameInput.classList.contains("hidden");

  const url = isSignUp ? "/api/auth/signup" : "/api/auth/login";

  const body = isSignUp
    ? { name: nameInput.value, email, password }
    : { email, password };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });

  const data = await res.json();

  if (res.ok) {
    window.location.href = "/dashboard";
  } else {
    alert(data.error || "Error");
  }
}
