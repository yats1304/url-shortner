import {
  signupPostRequestBodySchema,
  loginPostRequestBodySchema,
} from "../validation/request.validation.js";
import { getUserByEmail, createUser } from "../services/user.service.js";
import { hashedPasswordWithSalt } from "../utils/hashed.js";
import { createUserToken } from "../utils/token.js";

export const Signup = async (req, res) => {
  const validationResults = await signupPostRequestBodySchema.safeParseAsync(
    req.body
  );

  if (validationResults.error) {
    return res.status(400).json({ error: validationResults.error.format() });
  }

  const { firstname, lastname, email, password } = validationResults.data;

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    return res
      .status(400)
      .json({ error: `User with email ${email} is already exist!` });
  }

  const user = await createUser(firstname, lastname, email, password);

  return res.status(201).json({ data: { userId: user.id } });
};

export const Login = async (req, res) => {
  const validationResults = await loginPostRequestBodySchema.safeParseAsync(
    req.body
  );

  if (validationResults.error) {
    return res.status(400).json({ error: validationResults.error });
  }

  const { email, password } = validationResults.data;

  const user = await getUserByEmail(email);

  if (!user) {
    return res
      .status(400)
      .json({ error: `User with email ${email} is does not exist!` });
  }

  const { password: hashedPassword } = hashedPasswordWithSalt(
    password,
    user.salt
  );

  if (user.password !== hashedPassword) {
    return res.status(400).json({ error: "Invalid password" });
  }

  const token = await createUserToken({ id: user.id });

  return res.json({ token });
};
