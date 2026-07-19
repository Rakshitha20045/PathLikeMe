"use client";

export default function DeleteButton({ storyId }: { storyId: string }) {
  const handleDelete = async () => {
    if (confirm("Delete this story?")) {
      await fetch(`/api/stories/${storyId}`, { method: "DELETE" });
      window.location.reload();
    }
  };

  return (
    <button className="btn secondary" onClick={handleDelete}>
      Delete
    </button>
  );
}