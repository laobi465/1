import type { User, RegisterPayload, LoginLog, Role } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay } from "../lib/utils";
import { seed } from "./seed";

class AuthService {
  private ensureSeed() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  listUsers(): User[] {
    this.ensureSeed();
    return storage.get<User[]>(KEYS.users, []);
  }

  private save(users: User[]) {
    storage.set(KEYS.users, users);
  }

  async login(account: string, password: string): Promise<{ user: User; token: string }> {
    this.ensureSeed();
    const users = this.listUsers();
    const user = users.find((u) => u.account === account && u.password === password);
    this.logLogin(account, user?.role || "user", !!user);
    if (!user) throw new Error("账号或密码错误");
    if (user.status === "banned") throw new Error("账号已被封禁,请联系客服");
    const updated = { ...user, lastLoginAt: Date.now() };
    this.save(users.map((u) => (u.id === user.id ? updated : u)));
    const token = btoa(`${user.id}:${Date.now()}`);
    storage.set(KEYS.session, { userId: user.id, token, role: user.role });
    return delay({ user: updated, token });
  }

  async register(payload: RegisterPayload): Promise<{ user: User; token: string }> {
    this.ensureSeed();
    const users = this.listUsers();
    if (users.some((u) => u.account === payload.account)) throw new Error("该账号已注册");
    const user: User = {
      id: uid("u_"),
      account: payload.account,
      password: payload.password,
      nickname: payload.nickname || "用户" + payload.account.slice(0, 4),
      role: "user",
      balance: 0,
      status: "active",
      verified: false,
      level: 1,
      tags: [],
      createdAt: Date.now(),
      lastLoginAt: Date.now(),
    };
    this.save([...users, user]);
    const token = btoa(`${user.id}:${Date.now()}`);
    storage.set(KEYS.session, { userId: user.id, token, role: user.role });
    return delay({ user, token });
  }

  logout(): void {
    storage.remove(KEYS.session);
  }

  current(): User | null {
    const session = storage.get<{ userId: string; token: string; role: Role } | null>(KEYS.session, null);
    if (!session) return null;
    return this.listUsers().find((u) => u.id === session.userId) || null;
  }

  setCurrent(user: User): void {
    const users = this.listUsers().map((u) => (u.id === user.id ? user : u));
    this.save(users);
  }

  private logLogin(account: string, role: Role, success: boolean): void {
    const logs = storage.get<LoginLog[]>(KEYS.loginLogs, []);
    logs.unshift({
      id: uid("ll_"),
      account,
      role,
      ip: "127.0.0.1",
      ua: navigator.userAgent.slice(0, 80),
      success,
      createdAt: Date.now(),
    });
    storage.set(KEYS.loginLogs, logs.slice(0, 500));
  }

  loginLogs(): LoginLog[] {
    return storage.get<LoginLog[]>(KEYS.loginLogs, []);
  }
}

export const authService = new AuthService();
