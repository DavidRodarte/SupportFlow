'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { collection, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { newTicketSchema } from '@/lib/schemas';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Loader2, Paperclip, X } from 'lucide-react';
import type { TicketPriority, Category } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { createTicket } from '@/lib/firebase/data-service';

type NewTicketFormValues = z.infer<typeof newTicketSchema>;
const priorities: TicketPriority[] = ['Low', 'Medium', 'High', 'Critical'];

export default function NewTicketPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const firestore = useFirestore();

  const categoriesRef = useMemoFirebase(() => firestore ? collection(firestore, 'categories') : null, [firestore]);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesRef);

  const form = useForm<NewTicketFormValues>({
    resolver: zodResolver(newTicketSchema),
    defaultValues: {
      title: '',
      category: '',
      priority: 'Medium',
      description: '',
    },
  });
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      if (attachments.length + newFiles.length > 5) {
        toast({
            variant: "destructive",
            title: "Upload limit exceeded",
            description: "You can only attach up to 5 files."
        });
        return;
      }
      setAttachments(prev => [...prev, ...newFiles]);
    }
  };
  
  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  }

  const onSubmit = async (data: NewTicketFormValues) => {
    setIsLoading(true);
    
    if (!user || !firestore) {
        toast({ variant: 'destructive', title: 'You must be logged in.' });
        setIsLoading(false);
        return;
    }

    try {
      const newTicketId = await createTicket(firestore, user, data, attachments);

      toast({
        title: 'Ticket Submitted!',
        description: `Your ticket (${newTicketId}) has been created successfully.`,
      });
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: "Could not create the ticket. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Create a New Ticket</CardTitle>
        <CardDescription>
          Please provide as much detail as possible so we can assist you effectively.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Unable to reset password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingCategories}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a priority level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {priorities.map(p => (
                             <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your issue in detail..."
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>Attachments</FormLabel>
              <FormControl>
                <div className="relative border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
                    <Paperclip className="mx-auto h-12 w-12 text-muted-foreground"/>
                    <p className="mt-2 text-sm text-muted-foreground">Drag & drop files here, or click to select files</p>
                    <p className="text-xs text-muted-foreground">Max 5 files.</p>
                    <Input id="file-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" multiple onChange={handleFileChange} />
                </div>
              </FormControl>
               {attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                    {attachments.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 rounded-md border bg-secondary/50">
                            <span className="text-sm font-medium truncate">{file.name}</span>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeAttachment(index)}>
                                <X className="h-4 w-4"/>
                            </Button>
                        </div>
                    ))}
                </div>
               )}
            </FormItem>
            
            <div className="flex justify-end">
                <Button type="submit" disabled={isLoading} size="lg">
                {isLoading ? <Loader2 className="animate-spin" /> : 'Submit Ticket'}
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
