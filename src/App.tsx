import React, { useState, useEffect, useMemo } from 'react';
import { Layout, Row, Col, Card, Button, Statistic, Progress, Typography, Space, List, notification, Badge, Modal } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Zap, Users, Wallet, Factory, HardDrive, AlertTriangle, Rocket, ShieldCheck, Bug } from 'lucide-react';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

// --- ТИПЫ ДАННЫХ ---
interface Building {
  id: string;
  name: string;
  cost: number;
  powerCost: number;
  income: number;
  residents: number;
  icon: React.ReactNode;
}

const BUILDINGS: Building[] = [
  { id: 'house', name: 'Жилой Модуль', cost: 150, powerCost: 10, income: 40, residents: 100, icon: <Building2 color="#1890ff" /> },
  { id: 'power', name: 'Реактор', cost: 400, powerCost: -150, income: -60, residents: 0, icon: <Zap color="#faad14" /> },
  { id: 'factory', name: 'Нейро-Завод', cost: 800, powerCost: 50, income: 250, residents: 0, icon: <Factory color="#52c41a" /> },
  { id: 'server', name: 'Дата-Центр', cost: 2000, powerCost: 120, income: 700, residents: 0, icon: <HardDrive color="#eb2f96" /> },
];

export default function CyberCity() {
  // Ресурсы
  const [money, setMoney] = useState(1500);
  const [powerUsed, setPowerUsed] = useState(0);
  const [powerMax, setPowerMax] = useState(200);
  const [population, setPopulation] = useState(0);
  const [buildings, setBuildings] = useState<string[]>([]); // Массив ID построенных зданий

  // Экономика
  const netIncome = useMemo(() => {
    return buildings.reduce((acc, id) => {
      const b = BUILDINGS.find(item => item.id === id);
      return acc + (b?.income || 0);
    }, 0);
  }, [buildings]);

  // Таймер экономики (каждые 2 сек)
  useEffect(() => {
    const timer = setInterval(() => {
      setMoney(prev => prev + netIncome);
    }, 2000);
    return () => clearInterval(timer);
  }, [netIncome]);

  // --- НОВАЯ МЕХАНИКА: СОБЫТИЯ ---
  useEffect(() => {
    const eventTimer = setInterval(() => {
      if (Math.random() > 0.7) triggerRandomEvent();
    }, 15000);
    return () => clearInterval(eventTimer);
  }, [buildings]);

  const triggerRandomEvent = () => {
    const events = [
      { 
        title: 'Хакерская атака!', 
        desc: 'Вирус заблокировал счета. Вы теряете 500 кредитов.', 
        action: () => setMoney(m => Math.max(0, m - 500)),
        icon: <Bug color="#f5222d" />
      },
      { 
        title: 'Технологический прорыв', 
        desc: 'Инвесторы в восторге! Грант +1000 кредитов.', 
        action: () => setMoney(m => m + 1000),
        icon: <Rocket color="#52c41a" />
      }
    ];
    const ev = events[Math.floor(Math.random() * events.length)];
    
    notification.open({
      message: ev.title,
      description: ev.desc,
      icon: ev.icon,
      placement: 'bottomRight',
      duration: 5
    });
    ev.action();
  };

  // Постройка
  const handleBuild = (type: Building) => {
    if (money < type.cost) return notification.error({ message: 'Нет денег!' });
    if (type.powerCost > 0 && (powerMax - powerUsed) < type.powerCost) {
      return notification.warning({ message: 'Недостаточно энергии!', description: 'Постройте Реактор.' });
    }

    setMoney(m => m - type.cost);
    setBuildings(prev => [...prev, type.id]);
    setPopulation(p => p + type.residents);
    if (type.id === 'power') {
      setPowerMax(pm => pm + Math.abs(type.powerCost));
    } else {
      setPowerUsed(pu => pu + type.powerCost);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#000814', color: '#fff' }}>
      <Header style={{ background: '#001529', borderBottom: '1px solid #1890ff', padding: '0 20px', height: '70px' }}>
        <Row justify="space-between" align="middle">
          <Col><Title level={3} style={{ color: '#00f2ff', margin: 0, textShadow: '0 0 10px #00f2ff' }}>NEO-TOKYO BUILDER</Title></Col>
          <Col>
            <Space size="large">
              <Statistic title={<Text style={{color: '#888'}}>Кредиты</Text>} value={money} prefix={<Wallet color="#52c41a" />} valueStyle={{color: '#52c41a'}} />
              <Statistic title={<Text style={{color: '#888'}}>Доход</Text>} value={netIncome} suffix="/2с" valueStyle={{color: netIncome >= 0 ? '#1890ff' : '#f5222d'}} />
              <div style={{ width: 150 }}>
                <Text style={{color: '#888', fontSize: '12px'}}>Энергосеть: {powerUsed}/{powerMax}</Text>
                <Progress percent={Math.round((powerUsed/powerMax)*100)} size="small" status="active" strokeColor="#faad14" />
              </div>
            </Space>
          </Col>
        </Row>
      </Header>

      <Content style={{ padding: '30px' }}>
        <Row gutter={[24, 24]}>
          {/* Магазин зданий */}
          <Col xs={24} md={7}>
            <Card title="ИНЖЕНЕРНАЯ ПАНЕЛЬ" style={{ background: '#001529', borderColor: '#1890ff' }} headStyle={{ color: '#00f2ff', borderColor: '#1890ff' }}>
              <List
                dataSource={BUILDINGS}
                renderItem={item => (
                  <Button 
                    block 
                    type="default" 
                    onClick={() => handleBuild(item)}
                    style={{ height: '80px', marginBottom: '15px', background: '#000', color: '#fff', borderColor: '#333', textAlign: 'left' }}
                    disabled={money < item.cost}
                  >
                    <Row align="middle" gutter={12}>
                      <Col span={4}>{item.icon}</Col>
                      <Col span={20}>
                        <div style={{ fontWeight: 'bold', color: '#00f2ff' }}>{item.name}</div>
                        <div style={{ fontSize: '12px', color: '#888' }}>
                          Цена: {item.cost} ⚡ {item.powerCost > 0 ? `-${item.powerCost}` : `+${Math.abs(item.powerCost)}`}
                        </div>
                      </Col>
                    </Row>
                  </Button>
                )}
              />
            </Card>
          </Col>

          {/* Карта города */}
          <Col xs={24} md={17}>
            <Card 
              style={{ background: '#000', borderColor: '#1890ff', minHeight: '600px', backgroundImage: 'radial-gradient(#1890ff 0.5px, transparent 0.5px)', backgroundSize: '30px 30px' }}
              title={<span style={{color: '#fff'}}><Users size={16} /> Популяция: {population}</span>}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
                <AnimatePresence>
                  {buildings.map((id, index) => {
                    const b = BUILDINGS.find(item => item.id === id);
                    return (
                      <motion.div
                        key={index}
                        initial={{ scale: 0, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        whileHover={{ y: -5, boxShadow: '0 0 15px #1890ff' }}
                        style={{ width: '70px', height: '70px', background: '#001529', border: '1px solid #1890ff', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                      >
                        {b?.icon}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
}