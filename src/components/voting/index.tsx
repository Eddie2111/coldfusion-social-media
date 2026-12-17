"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { downvoteAction, getVoteCounts, upvoteAction } from "./voting.action";

interface IVotingProps {
  itemId: number;
  type: "comment" | "post";
}

interface IVoteButtonProps extends IVotingProps {
  disabled: boolean;
  onVoted: (nextScore?: number) => void;
}

export function Voting({ itemId, type }: IVotingProps) {
  const [count, setCount] = useState<number>(0);
  const [isPending, setIsPending] = useState<boolean>(false);

  const syncVotes = useCallback(async () => {
    setIsPending(true);
    try {
      const response = await getVoteCounts({ itemId, type });
      setCount((response?.upvotes ?? 0) - (response?.downvotes ?? 0));
    } finally {
      setIsPending(false);
    }
  }, [itemId, type]);

  useEffect(() => {
    syncVotes();
  }, [syncVotes]);

  const handleVoted = useCallback(
    async (nextScore?: number) => {
      if (typeof nextScore === "number") {
        setCount(nextScore);
      }
      await syncVotes();
    },
    [syncVotes]
  );

  return (
    <div className="flex flex-row items-center gap-4">
      <Upvote itemId={itemId} type={type} disabled={isPending} onVoted={handleVoted} />
      <span className="min-w-6 text-center text-sm font-medium tabular-nums">
        {count}
      </span>
      <Downvote itemId={itemId} type={type} disabled={isPending} onVoted={handleVoted} />
    </div>
  );
}

function Upvote({ itemId, type, disabled, onVoted }: IVoteButtonProps) {
  const onClick = async () => {
    const result = await upvoteAction({ itemId, type });
    const nextScore = result.ok
      ? result.counts.upvotes - result.counts.downvotes
      : undefined;
    onVoted(nextScore);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Upvote"
      className="rounded p-1 transition hover:bg-zinc-800 disabled:opacity-50"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}

function Downvote({ itemId, type, disabled, onVoted }: IVoteButtonProps) {
  const onClick = async () => {
    const result = await downvoteAction({ itemId, type });
    const nextScore = result.ok
      ? result.counts.upvotes - result.counts.downvotes
      : undefined;
    onVoted(nextScore);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Downvote"
      className="rounded p-1 transition hover:bg-zinc-800 disabled:opacity-50"
    >
      <ArrowDown className="h-4 w-4" />
    </button>
  );
}