
const grupos = [
  {
    id: 1,
    nombre: 'Lectores',
    area: 'Pastoral',
    descripcion: 'Grupo de servicio dedicado a la proclamación de la Palabra en las celebraciones litúrgicas.',
    horario: 'Según el horario de la Eucaristía',
lugar: 'Templo de la universidad',
    encargado: null,
    inscripcion: 'https://chat.whatsapp.com/CLl64pVTwHh4jBNAIMrcB0'
  },
  {
    id: 2,
    nombre: 'Pastoral Juvenil',
    area: 'Pastoral',
    descripcion: 'Comunidad de jóvenes universitarios que participan en espacios de fe y convivencia.',
    horario: 'Viernes a la 1:00 p. m.',
    lugar: 'Lugar variable',
    encargado: null,
    inscripcion: 'https://chat.whatsapp.com/HLR6HPXt80NAd1RCpe1rZI'
  },
  {
    id: 3,
    nombre: 'Catequesis',
    area: 'Pastoral',
    descripcion: 'Espacio de formación y preparación para los sacramentos.',
    horario: "Jueves a las 2:00 p. m. y viernes a las 3:00 p. m.",
    lugar: 'Sala de audiovisuales',
    encargado: 'Hermanas Misioneras y Dr. Ivis Romero',
    inscripcion: null
  },
  {
    id: 4,
    nombre: 'Monaguillos',
    area: 'Pastoral',
    descripcion: 'Grupo de servicio al altar durante las celebraciones litúrgicas.',
   horario: 'Según el horario de la Eucaristía',
lugar: 'Templo de la universidad',
    encargado: null,
    inscripcion: 'https://chat.whatsapp.com/FLValwMikOE6nxpjgV2tnV'
  },
  
{
  id: 5,
  nombre: 'Beca Completa Excelencia',
  area: 'Bienestar',
  descripcion: 'Grupo de comunicación para estudiantes de Beca Completa Excelencia.',
  horario: null,
  lugar: null,
  encargado: null,
  inscripcion: 'https://chat.whatsapp.com/HfWInr7jykF9zMArgb5fHH'
},
{
  id: 6,
  nombre: 'Beca Solidaridad Completa / Media Beca Solidaridad',
  area: 'Bienestar',
  descripcion: 'Grupo de comunicación para estudiantes de las becas de Solidaridad.',
  horario: null,
  lugar: null,
  encargado: null,
  inscripcion: 'https://chat.whatsapp.com/FBDDvByJPavCUJ0ajHXYHc'
},
{
  id: 7,
  nombre: 'Beca Diócesis u Obispado',
  area: 'Bienestar',
  descripcion: 'Grupo de comunicación para estudiantes vinculados a esta beca.',
  horario: null,
  lugar: null,
  encargado: null,
  inscripcion: 'https://chat.whatsapp.com/CH7QGI16BVdGkqmhbDUn8G'
},
{
  id: 8,
  nombre: 'Federación Estudiantil UNICAH SAP',
  area: 'Bienestar',
  descripcion: 'Espacio de comunicación y participación de la Federación Estudiantil del campus.',
  horario: null,
  lugar: null,
  encargado: null,
  inscripcion: 'https://chat.whatsapp.com/HjMjNv4PqotA8inx6wrVco'
}

]

function obtenerGrupos() {
  return grupos
}

module.exports = { obtenerGrupos }
