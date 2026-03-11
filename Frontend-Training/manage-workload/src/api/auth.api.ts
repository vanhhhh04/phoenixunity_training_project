import { api } from "./axios";
import {
  ListUsers,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  RegisterRequest,
  Task,
} from "../types/auth.type";

export type TaskStatsResponse = {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
};

export const loginApi = (payload: { user: LoginRequest }) => {
  return api.post<{ user: LoginResponse }>("/login", payload);
};

export const registerApi = (payload: { user: RegisterRequest }) => {
  return api.post("/register", payload);
};

export const refreshTokenApi = (refreshToken: string) => {
  return api.post<RefreshResponse>("/token/refresh", {
    refresh: refreshToken,
  });
};

export const getAllUsers = () => {
  return api.get<ListUsers>("/users");
};

export const getProfileUser = () => {
  return api.get<LoginResponse>("/profile");
};

export const updateUser = (payload: Record<string, unknown>) => {
  return api.put("/user/update", payload);
};

export const getTasks = () => {
  return api.get<Task[] | { results: Task[] }>("/task");
};

export const createTask = (taskData: Partial<Task>) => {
  return api.post("/task/", taskData);
};

export const updateTask = (taskId: string, taskData: Partial<Task>) => {
  return api.put(`/task/${taskId}/`, taskData);
};

export const deleteTask = (taskId: string) => {
  return api.delete(`/task/${taskId}`);
};

export const getTaskStats = () => {
  return api.get<TaskStatsResponse>("/task/stats/");
};
