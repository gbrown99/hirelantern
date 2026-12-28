// A new password, typed twice. checkPasswordsMatch does the comparing.
export default function PasswordFields({ name, label, required = false }) {
  return (
    <>
      <div className="field">
        <label htmlFor={name}>{label}</label>
        <input
          id={name}
          name={name}
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required={required}
        />
        <small>At least 8 characters, with a capital letter and a symbol such as ! or ?</small>
      </div>
      <div className="field">
        <label htmlFor="repeatPassword">Repeat the password</label>
        <input
          id="repeatPassword"
          name="repeatPassword"
          type="password"
          autoComplete="new-password"
          required={required}
        />
      </div>
    </>
  );
}
