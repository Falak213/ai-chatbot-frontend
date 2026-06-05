import { Dropdown, Empty, List, Segmented, Skeleton, Typography } from 'antd';
import {
  DeleteOutlined,
  InboxOutlined,
  MessageOutlined,
  MoreOutlined,
  PushpinFilled,
  PushpinOutlined,
  UndoOutlined,
} from '@ant-design/icons';

function buildMenuItems(item, view) {
  if (view === 'archived') {
    return [
      { key: 'restore', label: 'Restore to chats', icon: <UndoOutlined /> },
      { key: 'delete', label: 'Delete permanently', icon: <DeleteOutlined />, danger: true },
    ];
  }

  return [
    {
      key: 'pin',
      label: item.pinned ? 'Unpin chat' : 'Pin chat',
      icon: item.pinned ? <PushpinFilled /> : <PushpinOutlined />,
    },
    { key: 'archive', label: 'Archive chat', icon: <InboxOutlined /> },
    { key: 'delete', label: 'Delete chat', icon: <DeleteOutlined />, danger: true },
  ];
}

function handleMenuAction(key, item, { onPin, onArchive, onDelete }) {
  switch (key) {
    case 'pin':
      onPin(item.conversationId, !item.pinned);
      break;
    case 'archive':
      onArchive(item.conversationId, true);
      break;
    case 'restore':
      onArchive(item.conversationId, false);
      break;
    case 'delete':
      onDelete(item.conversationId);
      break;
    default:
      break;
  }
}

function ConversationSidebar({
  conversations,
  activeConversationId,
  loading,
  view,
  onViewChange,
  onSelect,
  onPin,
  onArchive,
  onDelete,
}) {
  if (loading) {
    return <Skeleton active paragraph={{ rows: 8 }} />;
  }

  return (
    <div className="sidebar-panel">
      <Segmented
        className="conversation-tabs"
        block
        value={view}
        onChange={onViewChange}
        options={[
          { label: 'Chats', value: 'active' },
          { label: 'Archived', value: 'archived' },
        ]}
      />

      {!conversations.length ? (
        <Empty
          className="sidebar-empty"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={view === 'archived' ? 'No archived chats' : 'No saved chats yet'}
        />
      ) : (
        <List
          className="conversation-list"
          dataSource={conversations}
          renderItem={(item) => {
            const isActive = item.conversationId === activeConversationId;

            return (
              <List.Item
                className={'conversation' + (isActive ? ' active' : '') + (item.pinned ? ' pinned' : '')}
                onClick={() => onSelect(item.conversationId)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect(item.conversationId);
                  }
                }}
              >
                <div className="conversation-leading">
                  {item.pinned ? (
                    <PushpinFilled className="pin-icon" aria-label="Pinned" />
                  ) : (
                    <MessageOutlined aria-hidden="true" />
                  )}
                </div>
                <div className="conversation-copy">
                  <Typography.Text ellipsis>{item.title}</Typography.Text>
                  <span>
                    {new Intl.DateTimeFormat(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(item.updatedAt))}
                  </span>
                </div>
                <Dropdown
                  menu={{
                    items: buildMenuItems(item, view),
                    onClick: ({ key, domEvent }) => {
                      domEvent.stopPropagation();
                      handleMenuAction(key, item, { onPin, onArchive, onDelete });
                    },
                  }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <button
                    type="button"
                    className="conversation-menu-btn"
                    aria-label="Conversation options"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <MoreOutlined />
                  </button>
                </Dropdown>
              </List.Item>
            );
          }}
        />
      )}
    </div>
  );
}

export default ConversationSidebar;
