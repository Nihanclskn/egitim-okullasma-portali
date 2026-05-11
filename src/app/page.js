"use client";

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Table, Button, Modal, Form, InputGroup } from 'react-bootstrap';

export default function Home() {
  const [enrollmentRate, setEnrollmentRate] = useState(null);
  const [genderParity, setGenderParity] = useState(null);
  const [loading, setLoading] = useState(true);

  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ ulke: '', oran: '', yil: '' });

  const handleClose = () => {
    setShowModal(false);
    setFormData({ ulke: '', oran: '', yil: '' });
    setEditId(null);
  };
  const handleShow = () => setShowModal(true);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    if (editId) {
      setRecords(records.map(record => record.id === editId ? { ...formData, id: editId } : record));
    } else {
      const newRecord = { ...formData, id: Date.now() };
      setRecords([...records, newRecord]);
    }
    handleClose();
  };

  const handleDelete = (id) => {
    setRecords(records.filter(record => record.id !== id));
  };

  const handleEdit = (record) => {
    setFormData({ ulke: record.ulke, oran: record.oran, yil: record.yil });
    setEditId(record.id);
    setShowModal(true);
  };

  const filteredRecords = records.filter(record => 
    record.ulke.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const tabloOrtalamasi = records.length > 0 
    ? (records.reduce((toplam, satir) => toplam + parseFloat(satir.oran || 0), 0) / records.length).toFixed(1)
    : 0;

  // --- 6. API İSTEKLERİ (SAYFA YÜKLENDİĞİNDE ÇALIŞIR) ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Kart 1: Küresel Ortalama
        const resOkul = await fetch('https://api.worldbank.org/v2/country/WLD/indicator/SE.PRM.ENRR?format=json');
        const dataOkul = await resOkul.json();
        const guncelOkulVerisi = dataOkul[1]?.find(item => item.value !== null);
        if(guncelOkulVerisi) setEnrollmentRate(guncelOkulVerisi.value.toFixed(1));

        // Kart 2: Cinsiyet Eşitliği Endeksi
        const resCinsiyet = await fetch('https://api.worldbank.org/v2/country/WLD/indicator/SE.ENR.PRIM.FM.ZS?format=json');
        const dataCinsiyet = await resCinsiyet.json();
        const guncelCinsiyetVerisi = dataCinsiyet[1]?.find(item => item.value !== null);
        if(guncelCinsiyetVerisi) setGenderParity(guncelCinsiyetVerisi.value.toFixed(2));

        // Tablo İçin 10 Büyük Ülke (Güvenli, Kısa ve Hızlı İstek)
        const seciliUlkeler = 'TR;DE;FR;GB;IT;US;CA;JP;KR;AU';
        const resTablo = await fetch(`https://api.worldbank.org/v2/country/${seciliUlkeler}/indicator/SE.PRM.ENRR?format=json&mrnev=1`);
        const dataTablo = await resTablo.json();
        
        if (dataTablo && dataTablo[1]) {
          let gercekVeriler = dataTablo[1]
            .filter(item => item.value !== null)
            .map((item, index) => ({
              id: Date.now() + index,
              ulke: item.country.value,
              oran: item.value.toFixed(1),
              yil: item.date
            }));

          // Verileri alfabetik olarak (A'dan Z'ye) sırala
          gercekVeriler.sort((a, b) => a.ulke.localeCompare(b.ulke));
          setRecords(gercekVeriler);
        }

        setLoading(false);
      } catch (error) {
        console.error("Hata:", error);
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <Container fluid className="p-4 bg-light min-vh-100">
      <h1 className="mb-4 text-dark fs-3 fw-bold">Eğitim ve Okullaşma Portalı - Admin Paneli</h1>
      
      <Row>
        <Col md={3}>
          <Card className="shadow-sm mb-4 border-0 h-100 text-center">
            <Card.Body>
              <Card.Title className="text-muted fs-6">Küresel Okullaşma Oranı</Card.Title>
              {/* "as='div'" ekleyerek Hydration hatasını çözdük */}
              <Card.Text as="div" className="fs-3 fw-bold text-primary">
                {loading ? <Spinner animation="border" size="sm" /> : `% ${enrollmentRate}`}
              </Card.Text>
              <small className="text-muted">World Bank Global API</small>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="shadow-sm mb-4 border-0 h-100 text-center">
            <Card.Body>
              <Card.Title className="text-muted fs-6">Cinsiyet Eşitliği Endeksi</Card.Title>
              <Card.Text as="div" className="fs-3 fw-bold text-success">
                {loading ? <Spinner animation="border" size="sm" /> : genderParity}
              </Card.Text>
              <small className="text-muted">Kız/Erkek Oranı (Dünya)</small>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="shadow-sm mb-4 border-0 h-100 text-center">
            <Card.Body>
              <Card.Title className="text-muted fs-6">Sistemdeki Aktif Kayıt</Card.Title>
              <Card.Text as="div" className="fs-3 fw-bold text-warning">
                {loading ? <Spinner animation="border" size="sm" /> : records.length}
              </Card.Text>
              <small className="text-muted">API + Manuel Kayıtlar</small>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="shadow-sm mb-4 border-0 h-100 text-center">
            <Card.Body>
              <Card.Title className="text-muted fs-6">Ortalama Eğitim Süresi</Card.Title>
              <Card.Text as="div" className="fs-3 fw-bold text-info">12.4 Yıl</Card.Text>
              <small className="text-muted">Küresel Gösterge</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Card className="shadow-sm border-0 mt-2">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="mb-0 text-dark">Ülke Veri Yönetimi</h4>
            <Button variant="primary" onClick={handleShow} className="px-4 py-2 shadow-sm">
              + Yeni Kayıt Ekle
            </Button>
          </div>

          <InputGroup className="mb-3 w-50">
            <InputGroup.Text className="bg-white border-end-0">
              <span role="img" aria-label="search">🔍</span>
            </InputGroup.Text>
            <Form.Control 
              className="border-start-0"
              placeholder="Ülke adına göre filtrele..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          <Table responsive hover className="align-middle mt-2">
            <thead className="table-light">
              <tr>
                <th>Ülke Adı</th>
                <th>Okullaşma Oranı (%)</th>
                <th>Veri Yılı</th>
                <th className="text-end">Aksiyonlar</th>
              </tr>
            </thead>
            <tbody>
              {records.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="fw-bold">{record.ulke}</td>
                    <td>% {record.oran}</td>
                    <td>{record.yil}</td>
                    <td className="text-end">
                      <Button variant="link" className="text-primary me-2 text-decoration-none" onClick={() => handleEdit(record)}>Düzelt</Button>
                      <Button variant="link" className="text-danger text-decoration-none" onClick={() => handleDelete(record.id)}>Sil</Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">
                    {loading ? <Spinner animation="border" variant="primary" /> : "Kayıt bulunamadı..."}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>

          <div className="mt-4 p-3 bg-light rounded d-flex justify-content-between align-items-center border">
            <div>
              <span className="text-muted me-2 font-monospace">VERİ ÖZETİ:</span>
              <span className="fw-bold">Toplam {records.length} Ülke Kaydı</span>
            </div>
            <div className="bg-white px-4 py-2 rounded shadow-sm border">
              <span className="text-muted me-2 small uppercase">TABLO ORTALAMASI:</span>
              <span className="fs-5 fw-bold text-primary">% {tabloOrtalamasi}</span>
            </div>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold">{editId ? 'Kaydı Güncelle' : 'Yeni Kayıt Ekle'}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-4">
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="small text-muted fw-bold">ÜLKE ADI</Form.Label>
              <Form.Control type="text" name="ulke" value={formData.ulke} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small text-muted fw-bold">OKULLAŞMA ORANI (%)</Form.Label>
              <Form.Control type="number" name="oran" value={formData.oran} onChange={handleChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small text-muted fw-bold">VERİ YILI</Form.Label>
              <Form.Control type="number" name="yil" value={formData.yil} onChange={handleChange} />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="light" onClick={handleClose}>İptal</Button>
          <Button variant="primary" className="px-4" onClick={handleSave}>Kaydet</Button>
        </Modal.Footer>
      </Modal>

      <footer className="text-center mt-5 mb-3 text-muted">
        <hr className="w-25 mx-auto mb-4" />
        <small>Hazırlayan: Nihan Çalışkan | Yönetim Bilişim Sistemleri</small>
      </footer>
    </Container>
  );
}