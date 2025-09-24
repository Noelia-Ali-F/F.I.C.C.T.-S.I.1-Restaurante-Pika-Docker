import React, { useEffect, useRef } from 'react';
import { Button, Container, Grid, Header, Segment, Card, Icon } from 'semantic-ui-react';
import { useNavigate } from 'react-router-dom';
import './Home.scss';

export function Home() {
  const sectionsRef = useRef([]);
  const cardsRef = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    let observer = null;
    let cardObserver = null;

    try {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      }, observerOptions);

      // Observe sections
      sectionsRef.current.forEach((section) => {
        if (section) observer.observe(section);
      });

      // Animate cards with stagger effect
      cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cards = entry.target.querySelectorAll('.ui.card');
            cards.forEach((card, index) => {
              setTimeout(() => {
                card.style.animationDelay = `${index * 0.1}s`;
                card.classList.add('animate-in');
              }, index * 100);
            });
          }
        });
      }, observerOptions);

      cardsRef.current.forEach((section) => {
        if (section) cardObserver.observe(section);
      });
    } catch (error) {
      console.log('IntersectionObserver not supported:', error);
    }

    // Parallax effect for hero background
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const hero = document.querySelector('.hero-section');
      if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      if (observer) observer.disconnect();
      if (cardObserver) cardObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const menuDelDia = [
    { nombre: 'Salteña Paceña', precio: 18, descripcion: 'Empanada jugosa rellena de carne, papa y arveja con caldo especiado' },
    { nombre: 'Silpancho Cochabambino', precio: 25, descripcion: 'Milanesa de carne sobre arroz con huevo frito y ensalada' },
    { nombre: 'Pique a lo Macho', precio: 22, descripcion: 'Carne de res y chorizo con papas fritas y vegetales picantes' },
    { nombre: 'Llajua con Papa Rellena', precio: 16, descripcion: 'Papa rellena de carne acompañada de llajua boliviana' }
  ];

  const menuSemanal = [
    { dia: 'Lunes', plato: 'Fricasé de Cerdo', precio: 20 },
    { dia: 'Martes', plato: 'Trucha del Titicaca', precio: 28 },
    { dia: 'Miércoles', plato: 'Charque de Llama', precio: 32 },
    { dia: 'Jueves', plato: 'Majadito Batido', precio: 18 },
    { dia: 'Viernes', plato: 'Asado Cruceño', precio: 35 },
    { dia: 'Sábado', plato: 'Pacumutu', precio: 24 },
    { dia: 'Domingo', plato: 'Chairo Paceño', precio: 14 }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <Segment
        className="hero-section"
        inverted
        textAlign="center"
        style={{
          minHeight: '100vh',
          padding: '1em 0em',
          background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3") center/cover'
        }}
        vertical
      >
        <Container text>
          <Header
            as="h1"
            content="Restaurante PIKA"
            style={{
              fontSize: '4em',
              fontWeight: 'normal',
              marginBottom: 0,
              marginTop: '3em',
              color: 'white',
              textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
            }}
          />
          <Header
            as="h2"
            content="Sabores Bolivianos"
            style={{
              fontSize: '1.7em',
              fontWeight: 'normal',
              marginTop: '1.5em',
              color: 'white',
              textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
            }}
          />
          <div style={{ marginTop: '2em' }}>
            <Button
              primary
              size="huge"
              style={{ marginRight: '1em' }}
              onClick={() => navigate('/admin/login')}
            >
              <Icon name="lock" />
              Acceso Personal
            </Button>
            <Button
              secondary
              size="huge"
              onClick={() => navigate('/register')}
            >
              <Icon name="mail outline" />
              Newsletter Clientes
            </Button>
          </div>
        </Container>
      </Segment>

      {/* Platos Destacados */}
      <div ref={(el) => sectionsRef.current[0] = el}>
        <Segment
          className="section-animate food-section"
          style={{ padding: '8em 0em' }}
          vertical
        >
        <Container>
          <Header as="h2" textAlign="center" style={{ fontSize: '3em', marginBottom: '2em' }}>
            Nuestros Platos Estrella
          </Header>
          <Grid stackable>
            <Grid.Row columns={4}>
              <Grid.Column>
                <div style={{
                  width: '200px',
                  height: '200px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #FF6B35, #F7931E)',
                  margin: '0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3em',
                  marginBottom: '1em'
                }}>
                  🥟
                </div>
                <Header as="h3" textAlign="center">Salteña</Header>
                <p style={{ textAlign: 'center' }}>El orgullo de la cocina boliviana</p>
              </Grid.Column>
              <Grid.Column>
                <div style={{
                  width: '200px',
                  height: '200px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #667eea, #764ba2)',
                  margin: '0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3em',
                  marginBottom: '1em'
                }}>
                  🍖
                </div>
                <Header as="h3" textAlign="center">Silpancho</Header>
                <p style={{ textAlign: 'center' }}>Tradición cochabambina única</p>
              </Grid.Column>
              <Grid.Column>
                <div style={{
                  width: '200px',
                  height: '200px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #f093fb, #f5576c)',
                  margin: '0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3em',
                  marginBottom: '1em'
                }}>
                  🌶️
                </div>
                <Header as="h3" textAlign="center">Pique Macho</Header>
                <p style={{ textAlign: 'center' }}>Sabor picante y auténtico</p>
              </Grid.Column>
              <Grid.Column>
                <div style={{
                  width: '200px',
                  height: '200px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #4facfe, #00f2fe)',
                  margin: '0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3em',
                  marginBottom: '1em'
                }}>
                  🌿
                </div>
                <Header as="h3" textAlign="center">Llajua</Header>
                <p style={{ textAlign: 'center' }}>El condimento nacional</p>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </Container>
        </Segment>
      </div>

      {/* Menú del Día */}
      <div ref={(el) => sectionsRef.current[1] = el}>
        <Segment
          className="section-animate"
          style={{ padding: '8em 0em', backgroundColor: '#f8f8f8' }}
          vertical
        >
        <Container>
          <Header as="h2" textAlign="center" style={{ fontSize: '3em', marginBottom: '2em' }}>
            Menú del Día
          </Header>
          <div ref={(el) => cardsRef.current[0] = el}>
            <Card.Group itemsPerRow={2} stackable>
            {menuDelDia.map((plato, index) => (
              <Card key={index}>
                <Card.Content>
                  <Card.Header>{plato.nombre}</Card.Header>
                  <Card.Meta>
                    <div className="price-container">
                      <span className="price">Bs. {plato.precio}</span>
                    </div>
                  </Card.Meta>
                  <Card.Description>
                    {plato.descripcion}
                  </Card.Description>
                </Card.Content>
                <Card.Content extra>
                  <Button primary fluid>
                    <Icon name="add to cart" />
                    Agregar al Pedido
                  </Button>
                </Card.Content>
              </Card>
            ))}
            </Card.Group>
          </div>
        </Container>
        </Segment>
      </div>

      {/* Menú Semanal */}
      <div ref={(el) => sectionsRef.current[2] = el}>
        <Segment
          className="section-animate"
          style={{ padding: '8em 0em' }}
          vertical
        >
        <Container>
          <Header as="h2" textAlign="center" style={{ fontSize: '3em', marginBottom: '2em' }}>
            Menú de la Semana
          </Header>
          <div ref={(el) => cardsRef.current[1] = el}>
            <Grid stackable columns={7}>
            {menuSemanal.map((menu, index) => (
              <Grid.Column key={index}>
                <Card>
                  <Card.Content textAlign="center">
                    <Card.Header style={{ color: '#d2691e' }}>{menu.dia}</Card.Header>
                    <Card.Description>
                      <strong>{menu.plato}</strong>
                    </Card.Description>
                    <Card.Meta style={{ marginTop: '1em' }}>
                      <div className="price-container">
                        <span className="price floating" style={{ fontSize: '1.2em', color: '#e74c3c' }}>
                          Bs. {menu.precio}
                        </span>
                      </div>
                    </Card.Meta>
                  </Card.Content>
                </Card>
              </Grid.Column>
            ))}
            </Grid>
          </div>
        </Container>
        </Segment>
      </div>

      {/* Footer */}
      <Segment inverted vertical style={{ padding: '5em 0em', backgroundColor: '#1b1c1d' }}>
        <Container>
          <Grid divided inverted stackable>
            <Grid.Row>
              <Grid.Column width={6}>
                <Header inverted as="h4" content="Sobre Nosotros" />
                <p>
                  Restaurante familiar con más de 20 años sirviendo la mejor comida boliviana
                  con ingredientes frescos y recetas tradicionales del altiplano.
                </p>
              </Grid.Column>
              <Grid.Column width={5}>
                <Header inverted as="h4" content="Horarios" />
                <p>Lunes - Domingo: 11:00 AM - 10:00 PM</p>
                <p>Delivery disponible</p>
              </Grid.Column>
              <Grid.Column width={5}>
                <Header inverted as="h4" content="Contacto" />
                <p>📍 Av. 16 de Julio 456, La Paz</p>
                <p>📞 (02) 234-5678</p>
                <p>📧 info@saboresbolivia.com</p>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </Container>
      </Segment>
    </div>
  );
}
