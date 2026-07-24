
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  userId: string;
}

export enum FilterType {
  ALL = 'all',
  ACTIVE = 'active',
  COMPLETED = 'completed'
}
