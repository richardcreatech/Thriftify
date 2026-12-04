import { useState } from "react";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("login", form); // call your API here
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h1>Welcome back</h1>

      <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />

      <button type="submit">Log in</button>
    </form>
  );
}