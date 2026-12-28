// Checks that a password in PasswordFields was typed the same way twice, and leaves
// only one of them in the form. The server checks everything else about it.
export default function checkPasswordsMatch(fields, name) {
  if (fields.get(name) !== fields.get('repeatPassword')) {
    throw new Error("The two passwords aren't the same");
  }
  fields.delete('repeatPassword');
}
