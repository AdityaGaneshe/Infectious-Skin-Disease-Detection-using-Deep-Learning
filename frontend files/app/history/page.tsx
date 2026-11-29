'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { History, Trash2, Activity, ShieldOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/alert-dialog';
import { ScanCard } from '@/components/history/scan-card';
import { EmptyState } from '@/components/site/empty-state';
import { PageHeader } from '@/components/site/page-header';
import {
  listHistory,
  deleteHistoryItem,
  clearHistory,
  type HistoryEntry,
} from '@/lib/storage';
import { toast } from 'sonner';

export default function HistoryPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);

  const refresh = useCallback(() => {
    setEntries(listHistory());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleDelete = (id: string) => {
    deleteHistoryItem(id);
    refresh();
    toast.success('Scan removed from history.');
  };

  const handleClearAll = () => {
    clearHistory();
    refresh();
    toast.success('History cleared.');
  };

  const isEmpty = entries !== null && entries.length === 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <PageHeader
        eyebrow="Local history"
        title="Your screening history"
        description="A local log of previous screenings in this browser. No data leaves your device."
      />

      <div className="mt-8 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {entries === null
            ? 'Loading…'
            : `${entries.length} scan${entries.length === 1 ? '' : 's'} stored locally`}
        </p>
        {entries && entries.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
                Clear all
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all history?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently remove every scan stored in this browser.
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleClearAll}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Clear all
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {entries === null ? null : isEmpty ? (
          <EmptyState
            icon={<History className="h-7 w-7" />}
            title="No scans yet"
            description="When you run a screening, it will appear here so you can review it later. History is stored locally in your browser for this demo."
            action={
              <Button asChild className="gap-2">
                <Link href="/analyze">
                  <Activity className="h-4 w-4" />
                  Analyze an image
                </Link>
              </Button>
            }
          />
        ) : (
          entries.map((entry) => (
            <ScanCard key={entry.id} entry={entry} onDelete={handleDelete} />
          ))
        )}
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
        <ShieldOff className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
        <p>
          Privacy notice: scan history is stored only in this browser&apos;s
          local storage for the demo. Clearing your browser data will remove it.
          No scan is sent to or stored on a server.
        </p>
      </div>
    </div>
  );
}
