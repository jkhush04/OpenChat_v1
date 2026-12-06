export default function Sidebar({
  conversations,
  currentId,
  disabled,
  userName,
  onNew,
  onOpen,
  onDelete,
}) {
  return (
    <aside className="sidebar">
      <button className="primary newChat" onClick={onNew} disabled={disabled}>
        + New chat
      </button>

      <ul className="history">
        {conversations.map((c) => (
          <li
            key={c.id}
            className={c.id === currentId ? "active" : ""}
            onClick={() => !disabled && onOpen(c)}
          >
            <span className="title">{c.title}</span>
            <button
              className="iconBtn"
              title="Delete chat"
              disabled={disabled}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(c.id);
              }}
            >
              ✕
            </button>
          </li>
        ))}
        {conversations.length === 0 && <li className="muted empty">No chats yet</li>}
      </ul>

      <div className="sidebarFooter">{userName}</div>
    </aside>
  );
}
