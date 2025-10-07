'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '@/components/ui/select';
import { useCollection, useFirestore, useUser as useFirestoreUser } from '@/firebase';
import type { User, UserRole } from '@/lib/types';
import { Loader2, MoreHorizontal, ShieldAlert } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from '@/components/ui/dropdown-menu';
import { collection, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';

const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

export default function AdminUsersPage() {
  const { user: authUser, loading: isUserLoading } = useAuth();
  const firestore = useFirestore();
  const { data: user } = useFirestoreUser(authUser?.uid);
  
  const {data: users, isLoading: areUsersLoading} = useCollection<User>(
    firestore ? collection(firestore, 'users') : null
  );

  if (isUserLoading || areUsersLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }
  
  if (user?.role !== 'ADMIN') {
    return (
      <Card className="text-center">
        <CardHeader>
            <ShieldAlert className="mx-auto h-12 w-12 text-destructive"/>
          <CardTitle>Access Denied</CardTitle>
          <CardDescription>
            You do not have permission to view this page.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (!firestore) return;
    const userDocRef = doc(firestore, 'users', userId);
    await updateDoc(userDocRef, { role: newRole });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground">
          View and manage all registered users in the system.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={u.avatarUrl} alt={u.name} />
                            <AvatarFallback>{getInitials(u.name)}</AvatarFallback>
                        </Avatar>
                        <span className='font-medium'>{u.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select defaultValue={u.role} onValueChange={(newRole: UserRole) => handleRoleChange(u.id, newRole)}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue/>
                        </SelectTrigger>
                        <SelectContent>
                            {(['USER', 'AGENT', 'ADMIN'] as UserRole[]).map(role => (
                                <SelectItem key={role} value={role}>{role}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{u.email}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>Reset Password</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive focus:text-destructive">Block Access</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
