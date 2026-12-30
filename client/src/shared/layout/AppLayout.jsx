import { useState } from 'react';
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  ScheduleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Drawer, Dropdown, Flex, Grid, Layout, Menu, theme } from 'antd';
import { Link, Outlet, useLocation } from 'react-router';

export function AppLayout({ nav, user, onLogout }) {
  const { token } = theme.useToken();
  const isMobile = Grid.useBreakpoint().md === false;
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  const active = nav.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`));
  const border = `1px solid ${token.colorBorderSecondary}`;

  const menu = (
    <Menu
      mode="inline"
      style={{ borderInlineEnd: 0 }}
      selectedKeys={active ? [active.to] : []}
      onClick={() => setDrawerOpen(false)}
      items={nav.map(({ to, label, icon }) => ({
        key: to,
        icon,
        label: <Link to={to}>{label}</Link>,
      }))}
    />
  );

  const toggle = isMobile
    ? { icon: <MenuOutlined />, label: 'เปิดเมนู', onClick: () => setDrawerOpen(true) }
    : {
        icon: collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />,
        label: collapsed ? 'ขยายเมนู' : 'ย่อเมนู',
        onClick: () => setCollapsed(!collapsed),
      };

  return (
    <Layout style={{ minHeight: '100dvh' }}>
      {!isMobile && (
        <Layout.Sider
          collapsed={collapsed}
          collapsedWidth={64}
          width={208}
          trigger={null}
          style={{ borderInlineEnd: border }}
        >
          <Flex align="center" justify="center" style={{ height: 64 }}>
            <ScheduleOutlined
              aria-label="Work Management"
              style={{ fontSize: 28, color: token.colorPrimary }}
            />
          </Flex>
          {menu}
        </Layout.Sider>
      )}

      <Layout>
        <Layout.Header style={{ borderBottom: border }}>
          <Flex align="center" justify="space-between" style={{ height: '100%' }}>
            <Button type="text" icon={toggle.icon} aria-label={toggle.label} onClick={toggle.onClick} />
            <Dropdown
              trigger={['click']}
              placement="bottomRight"
              menu={{
                items: [
                  { key: 'name', icon: <UserOutlined />, label: user.name, disabled: true },
                  { type: 'divider' },
                  {
                    key: 'logout',
                    icon: <LogoutOutlined />,
                    label: 'ออกจากระบบ',
                    danger: true,
                    onClick: onLogout,
                  },
                ],
              }}
            >
              <Button
                type="text"
                shape="circle"
                aria-label="บัญชีผู้ใช้"
                icon={<Avatar size={30} icon={<UserOutlined />} style={{ background: token.colorPrimary }} />}
              />
            </Dropdown>
          </Flex>
        </Layout.Header>

        <Layout.Content style={{ padding: isMobile ? 16 : 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>

      <Drawer
        open={isMobile && drawerOpen}
        onClose={() => setDrawerOpen(false)}
        placement="left"
        size={240}
        title={<ScheduleOutlined aria-label="Work Management" style={{ fontSize: 24, color: token.colorPrimary }} />}
        styles={{ body: { padding: 0 } }}
      >
        {menu}
      </Drawer>
    </Layout>
  );
}
