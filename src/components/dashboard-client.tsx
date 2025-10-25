
'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  MoreHorizontal,
  PlusCircle,
  Timer,
  ArrowUpDown,
  Trash2,
  Edit,
  ExternalLink,
} from 'lucide-react';
import type { Resource, ProgressStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { deleteResource, updateResource } from '@/lib/db';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import SummarizeDialog from './summarize-dialog';
import StudyTimerDialog from './study-timer-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { formatTime } from '@/lib/format-time';
import { useFirestore } from '@/firebase';

interface DashboardClientProps {
  initialResources: Resource[];
  userId: string;
}

export default function DashboardClient({
  initialResources,
  userId,
}: DashboardClientProps) {
  const router = useRouter();
  const firestore = useFirestore();
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Resource;
    direction: 'ascending' | 'descending';
  } | null>({ key: 'createdAt', direction: 'descending' });

  useEffect(() => {
    setResources(initialResources);
  }, [initialResources]);

  const handleProgressUpdate = async (id: string, progress: ProgressStatus) => {
    await updateResource(firestore, userId, id, { progress });
  };
  
  const handleDelete = async (id: string) => {
    await deleteResource(firestore, userId, id);
  };

  const filteredAndSortedResources = useMemo(() => {
    let filtered = resources.filter(
      (resource) =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.tags.some((tag) =>
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    if (sortConfig !== null) {
      filtered.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];
        
        // Handle Firestore Timestamps
        const aValue = valA?.toDate ? valA.toDate() : valA;
        const bValue = valB?.toDate ? valB.toDate() : valB;

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [resources, searchTerm, sortConfig]);

  const requestSort = (key: keyof Resource) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === 'ascending'
    ) {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: keyof Resource) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    const icon = sortConfig.direction === 'ascending' ? '▲' : '▼';
    return <span className="ml-1">{icon}</span>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">My Learning Resources</CardTitle>
        <CardDescription>
          Your personal library of articles, videos, and tutorials.
        </CardDescription>
        <div className="flex items-center gap-2 pt-4">
          <Input
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer" onClick={() => requestSort('title')}>
                Title {getSortIndicator('title')}
              </TableHead>
              <TableHead
                className="hidden cursor-pointer md:table-cell"
                onClick={() => requestSort('category')}
              >
                Category {getSortIndicator('category')}
              </TableHead>
              <TableHead className="hidden md:table-cell">Tags</TableHead>
              <TableHead className="cursor-pointer" onClick={() => requestSort('progress')}>
                Status {getSortIndicator('progress')}
              </TableHead>
              <TableHead
                className="hidden cursor-pointer sm:table-cell"
                onClick={() => requestSort('createdAt')}
              >
                Added {getSortIndicator('createdAt')}
              </TableHead>
               <TableHead
                className="hidden cursor-pointer lg:table-cell"
                onClick={() => requestSort('timeSpent')}
              >
                Time Spent {getSortIndicator('timeSpent')}
              </TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedResources.length > 0 ? (
              filteredAndSortedResources.map((resource) => (
                <TableRow key={resource.id}>
                  <TableCell className="font-medium">{resource.title}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {resource.category}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {resource.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={resource.progress === 'Completed' ? 'default' : resource.progress === 'In Progress' ? 'outline' : 'secondary'}>
                        {resource.progress}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {resource.createdAt ? formatDistanceToNow(resource.createdAt.toDate(), { addSuffix: true }) : 'N/A'}
                  </TableCell>
                  <TableCell className="hidden font-code tracking-tight lg:table-cell">
                    {formatTime(resource.timeSpent)}
                  </TableCell>
                  <TableCell>
                    <AlertDialog>
                       <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild><a href={resource.url} target="_blank" rel="noopener noreferrer" className="cursor-pointer"><ExternalLink className="mr-2 h-4 w-4"/>Open Link</a></DropdownMenuItem>
                         <SummarizeDialog url={resource.url} />
                         <StudyTimerDialog resource={resource} userId={userId} />
                        <DropdownMenuSeparator />
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger><Edit className="mr-2 h-4 w-4"/>Change Status</DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent>
                              {(['Not Started', 'In Progress', 'Completed'] as ProgressStatus[]).map(status => (
                                <DropdownMenuItem key={status} onClick={() => handleProgressUpdate(resource.id, status)} className="cursor-pointer">{status}</DropdownMenuItem>
                              ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>

                        <DropdownMenuSeparator />
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive cursor-pointer" onSelect={(e) => e.preventDefault()}>
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                        </AlertDialogTrigger>

                      </DropdownMenuContent>
                    </DropdownMenu>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the resource
                            "{resource.title}".
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(resource.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center"
                >
                  No resources found.
                   <Button variant="outline" size="sm" className="ml-4" onClick={() => router.push('/add')}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add your first link
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
