// 用户列表组件
import { User } from '../hooks/useYjsCollaboration';

interface UsersListProps {
  users: User[];
  currentUser: User | null;
}

export function UsersList({ users, currentUser }: UsersListProps) {
  return (
    <div className="absolute top-4 left-4 bg-white p-4 rounded-lg shadow-md z-10 min-w-[180px">
      <h3 className="font-semibold text-gray-800 mb-2">在线用户</h3>
      <ul className="space-y-2">
        {users.map(user => (
          <li key={user.id} className={`flex items-center gap-2 px-1">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: user.color }}
            />
            <span className="text-sm text-gray-700">
              {user.name}
              {user.id === currentUser?.id && <span className="text-gray-400 ml-1"> (你)</span>}
            </span>
          </li>
        ))}
        {users.length === 0 && (
          <li className="text-sm text-gray-400">暂无用户</li>
        )}
      </ul>
    </div>
  );
}
