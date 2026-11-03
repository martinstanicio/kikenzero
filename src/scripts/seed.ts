import { auth } from "@/auth";

async function main() {
  await auth.api.signUpEmail({
    body: {
      name: "John Doe",
      email: "john.doe@kikenzero.com",
      username: "12345678",
      password: "12345678",
      position: "Supervisor HSE",
      organizationalUnit: "Seguridad e Higiene",
    },
  });
}

main()
  .then(() => console.log("Seed completed successfully"))
  .catch(console.error);
