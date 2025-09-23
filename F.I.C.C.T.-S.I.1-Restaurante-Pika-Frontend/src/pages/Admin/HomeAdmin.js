import React from 'react';
import { Grid, Card, Statistic, Icon, Header, Segment, Table, Progress, Button } from 'semantic-ui-react';
import './HomeAdmin.scss';

export function HomeAdmin() {
  // Mock data para el dashboard
  const stats = {
    orders: { value: 47, change: '+12%', color: 'blue' },
    revenue: { value: 'Bs. 2,350', change: '+8%', color: 'green' },
    tables: { value: 12, change: '0%', color: 'orange' },
    customers: { value: 156, change: '+23%', color: 'purple' }
  };

  const recentOrders = [
    { id: '#001', table: 'Mesa 3', amount: 'Bs. 85', status: 'Preparando', time: '10:30' },
    { id: '#002', table: 'Mesa 7', amount: 'Bs. 120', status: 'Servido', time: '10:45' },
    { id: '#003', table: 'Mesa 1', amount: 'Bs. 65', status: 'Pendiente', time: '11:00' },
    { id: '#004', table: 'Mesa 5', amount: 'Bs. 95', status: 'Pagado', time: '11:15' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Preparando': return 'orange';
      case 'Servido': return 'blue';
      case 'Pendiente': return 'red';
      case 'Pagado': return 'green';
      default: return 'grey';
    }
  };

  return (
    <div className="admin-dashboard">
      <Header as="h1" className="dashboard-title">
        <Icon name="dashboard" />
        Dashboard PIKA
        <Header.Subheader>Panel de control del restaurante</Header.Subheader>
      </Header>

      {/* Estadísticas principales */}
      <Grid columns={4} stackable className="stats-grid">
        <Grid.Column>
          <Card className="stat-card">
            <Card.Content>
              <Statistic color={stats.orders.color}>
                <Statistic.Value>
                  <Icon name="shopping cart" />
                  {stats.orders.value}
                </Statistic.Value>
                <Statistic.Label>Pedidos Hoy</Statistic.Label>
              </Statistic>
              <div className="stat-change positive">{stats.orders.change}</div>
            </Card.Content>
          </Card>
        </Grid.Column>

        <Grid.Column>
          <Card className="stat-card">
            <Card.Content>
              <Statistic color={stats.revenue.color}>
                <Statistic.Value>
                  <Icon name="dollar sign" />
                  {stats.revenue.value}
                </Statistic.Value>
                <Statistic.Label>Ingresos Hoy</Statistic.Label>
              </Statistic>
              <div className="stat-change positive">{stats.revenue.change}</div>
            </Card.Content>
          </Card>
        </Grid.Column>

        <Grid.Column>
          <Card className="stat-card">
            <Card.Content>
              <Statistic color={stats.tables.color}>
                <Statistic.Value>
                  <Icon name="table" />
                  {stats.tables.value}
                </Statistic.Value>
                <Statistic.Label>Mesas Activas</Statistic.Label>
              </Statistic>
              <div className="stat-change neutral">{stats.tables.change}</div>
            </Card.Content>
          </Card>
        </Grid.Column>

        <Grid.Column>
          <Card className="stat-card">
            <Card.Content>
              <Statistic color={stats.customers.color}>
                <Statistic.Value>
                  <Icon name="users" />
                  {stats.customers.value}
                </Statistic.Value>
                <Statistic.Label>Clientes Hoy</Statistic.Label>
              </Statistic>
              <div className="stat-change positive">{stats.customers.change}</div>
            </Card.Content>
          </Card>
        </Grid.Column>
      </Grid>

      {/* Contenido principal */}
      <Grid columns={2} stackable className="main-content">
        <Grid.Column width={10}>
          <Segment className="recent-orders">
            <Header as="h3">
              <Icon name="clock" />
              Pedidos Recientes
            </Header>
            <div className="responsive-table-container">
              <Table unstackable className="responsive-table">
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Pedido</Table.HeaderCell>
                    <Table.HeaderCell>Mesa</Table.HeaderCell>
                    <Table.HeaderCell>Monto</Table.HeaderCell>
                    <Table.HeaderCell>Estado</Table.HeaderCell>
                    <Table.HeaderCell>Hora</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {recentOrders.map((order) => (
                    <Table.Row key={order.id}>
                      <Table.Cell data-label="Pedido">{order.id}</Table.Cell>
                      <Table.Cell data-label="Mesa">{order.table}</Table.Cell>
                      <Table.Cell data-label="Monto">{order.amount}</Table.Cell>
                      <Table.Cell data-label="Estado">
                        <Button
                          size="mini"
                          color={getStatusColor(order.status)}
                          content={order.status}
                        />
                      </Table.Cell>
                      <Table.Cell data-label="Hora">{order.time}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </div>
          </Segment>
        </Grid.Column>

        <Grid.Column width={6}>
          <Segment className="performance-card">
            <Header as="h3">
              <Icon name="chart line" />
              Rendimiento Hoy
            </Header>

            <div className="metric">
              <label>Ocupación de Mesas</label>
              <Progress percent={75} color="blue" />
              <span className="metric-value">9/12 mesas ocupadas</span>
            </div>

            <div className="metric">
              <label>Satisfacción Cliente</label>
              <Progress percent={92} color="green" />
              <span className="metric-value">4.6/5 estrellas</span>
            </div>

            <div className="metric">
              <label>Tiempo Promedio Servicio</label>
              <Progress percent={68} color="orange" />
              <span className="metric-value">18 minutos</span>
            </div>

            <div className="quick-actions">
              <Header as="h4">Acciones Rápidas</Header>
              <Button.Group size="small" fluid>
                <Button primary icon="plus" content="Nuevo Pedido" />
                <Button secondary icon="table" content="Ver Mesas" />
              </Button.Group>
            </div>
          </Segment>
        </Grid.Column>
      </Grid>
    </div>
  );
}
