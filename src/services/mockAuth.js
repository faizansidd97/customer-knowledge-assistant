const DUMMY_TOKEN = "dummy_token_123";
const DUMMY_USER = {
  email: "test@example.com",
  password: "123456",
  name: "Test User",
};

const MOCK_DELAY_MIN = 1000;
const MOCK_DELAY_MAX = 1500;

const wait = () =>
  new Promise((resolve) => {
    const delay = Math.floor(Math.random() * (MOCK_DELAY_MAX - MOCK_DELAY_MIN + 1)) + MOCK_DELAY_MIN;
    setTimeout(resolve, delay);
  });

const createUserFromPayload = (payload) => ({
  email: payload?.email || DUMMY_USER.email,
  name: payload?.name?.trim() || DUMMY_USER.name,
});

export const mockAuthApi = {
  async signup(payload) {
    await wait();
    return {
      success: true,
      message: "Account created successfully.",
      user: createUserFromPayload(payload),
    };
  },

  async login(payload) {
    await wait();
    const email = payload?.email?.trim();
    const password = payload?.password;

    if (!email || !password) {
      throw new Error("Email and password are required.");
    }

    const restrictToDummyUser = import.meta.env.VITE_AUTH_RESTRICT_TO_DUMMY === "true";
    const isDummyUser = email === DUMMY_USER.email && password === DUMMY_USER.password;

    if (restrictToDummyUser && !isDummyUser) {
      throw new Error("Use test@example.com / 123456 for mock login.");
    }

    return {
      token: DUMMY_TOKEN,
      user: isDummyUser ? { email: DUMMY_USER.email, name: DUMMY_USER.name } : createUserFromPayload(payload),
      message: "Login successful.",
    };
  },

  async getProfile() {
    await wait();
    const rawUser = localStorage.getItem("user");
    const user = rawUser ? JSON.parse(rawUser) : { email: DUMMY_USER.email, name: DUMMY_USER.name };
    return { user };
  },
};

