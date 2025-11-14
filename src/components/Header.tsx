import { CheckSquare, User } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-end sticky top-0 z-10">
      <div className="flex items-center gap-3">
        {/* Tasks Button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <CheckSquare className="w-4 h-4" />
              Tasks
              <Badge variant="secondary" className="ml-1 bg-orange-100 text-orange-700">
                3
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-80">
            <DropdownMenuLabel>My Tasks</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="p-2 space-y-2">
              <div className="p-3 hover:bg-gray-50 rounded-md cursor-pointer border border-gray-200">
                <div className="flex items-start justify-between mb-1">
                  <p className="text-sm text-gray-900">Review Q4 2024 Financial Statements</p>
                  <Badge variant="destructive" className="text-xs">High</Badge>
                </div>
                <p className="text-xs text-gray-600">Due: Nov 15, 2025</p>
              </div>
              <div className="p-3 hover:bg-gray-50 rounded-md cursor-pointer border border-gray-200">
                <div className="flex items-start justify-between mb-1">
                  <p className="text-sm text-gray-900">Complete TechFlow AI Due Diligence</p>
                  <Badge variant="secondary" className="text-xs">Medium</Badge>
                </div>
                <p className="text-xs text-gray-600">Due: Nov 18, 2025</p>
              </div>
              <div className="p-3 hover:bg-gray-50 rounded-md cursor-pointer border border-gray-200">
                <div className="flex items-start justify-between mb-1">
                  <p className="text-sm text-gray-900">Send LP Capital Call Notice</p>
                  <Badge variant="secondary" className="text-xs">Medium</Badge>
                </div>
                <p className="text-xs text-gray-600">Due: Nov 20, 2025</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-blue-600 cursor-pointer">
              View all tasks
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Account Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div>
                <p className="text-sm text-gray-900">Sarah Chen</p>
                <p className="text-xs text-gray-600">sarah.chen@georgi.ai</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <User className="w-4 h-4 mr-2" />
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              Account Settings
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              Preferences
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              Help & Support
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer text-red-600">
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}