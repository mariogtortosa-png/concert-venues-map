function About () {
    return (
     <div className="about-div">
         <div className="about-img">
            <img src="src\assets\mario_garcia_foto.jpg" alt="foto de Mario Garcia" />
         </div>
        <div className="about-img-txt">
            <p>Mi nombre es Mario García Tortosa y soy desarrollador web formado en Desarrollo de Aplicaciones Web (DAW). <br />
            Cuento con casi 10 años de experiencia previa como diseñador, una trayectoria que me ha permitido desarrollar una especial sensibilidad por la creación de interfaces cuidadas, intuitivas y centradas en la experiencia de usuario (UX/UI).
            <br/>
            Actualmente estoy orientando mi perfil hacia el desarrollo full-stack.</p>
        </div>
        <div className="about-text">
        <table id="first-table">
            <thead>
                <tr>
                    <th colSpan={2}>Títulos & certificaciones</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>2013 — </td>
                    <td>Ciclo formativo de grado superior en artes plásticas y diseño en ilustración</td>
                </tr>
                <tr>
                    <td>2015</td>
                    <td>Escuela de arte y superior de diseño. Alicante</td>
                </tr>
                <tr>
                    <td style={{padding: "6px 0px"}}></td>
                </tr>
                <tr>
                    <td>2024 — </td>
                    <td>Ciclo formativo de grado superior en desarrollo de aplicaciones web (DAW)</td>
                </tr>
                <tr>
                    <td>2026</td>
                    <td>Escuela de formación profesional MEDAC. Málaga</td>
                </tr>
                 <tr>
                    <td style={{padding: "6px 0px"}}></td>
                </tr>
                <tr>
                    <td>Julio</td>
                    <td>Certified System Administrator</td>
                </tr>
                <tr>
                    <td>2026</td>
                    <td>ServiceNow University</td>
                </tr>
            </tbody>            
        </table>
        <table>
            <thead>
                <tr>
                    <th colSpan={2}>Experiencia laboral</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Marzo — Junio</td>
                    <td>Trainee ServiceNow developer</td>
                </tr>
                <tr>
                    <td>2026</td>
                    <td>DXC Technology, Barcelona</td>
                </tr>
                
            </tbody>            
        </table>

        <p>Consulta mi <a target="_blank" href="https://github.com/mariogtortosa-png?tab=repositories">GitHub</a></p>

        </div>
     </div>
    )
}

export default About