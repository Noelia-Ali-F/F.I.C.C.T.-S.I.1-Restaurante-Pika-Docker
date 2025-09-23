import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateBolivia, getCurrentDateTimeBolivia } from './dateUtils';
import { TIMEZONE_CONFIG } from './constants';

/**
 * Genera un PDF profesional con los datos de auditoría
 * @param {Array} auditLogs - Array de logs de auditoría
 * @param {Object} filters - Filtros aplicados
 * @returns {Promise} - Promesa que se resuelve cuando se descarga el PDF
 */
export const generateAuditLogsPDF = async (auditLogs, filters = {}) => {
    try {
        // Crear nueva instancia de jsPDF
        const pdf = new jsPDF({
            orientation: 'landscape', // Horizontal para más columnas
            unit: 'mm',
            format: 'a4'
        });

        // Configuración de colores
        const colors = {
            primary: [41, 128, 185],      // Azul
            secondary: [149, 165, 166],   // Gris
            success: [39, 174, 96],       // Verde
            warning: [230, 126, 34],      // Naranja
            danger: [231, 76, 60],        // Rojo
            dark: [44, 62, 80],           // Azul oscuro
            light: [236, 240, 241]        // Gris claro
        };

        // HEADER DEL PDF
        // Logo y título principal
        pdf.setFontSize(24);
        pdf.setTextColor(...colors.primary);
        pdf.text('🍽️ RESTAURANTE PIKA', 20, 25);

        pdf.setFontSize(18);
        pdf.setTextColor(...colors.dark);
        pdf.text('BITÁCORA DEL SISTEMA', 20, 35);

        // Información del reporte
        pdf.setFontSize(10);
        pdf.setTextColor(...colors.secondary);
        const reportDate = getCurrentDateTimeBolivia();
        const timezone = TIMEZONE_CONFIG.country;
        pdf.text(`Fecha del reporte: ${reportDate} (${timezone})`, 20, 45);

        // Información de filtros aplicados
        let yPosition = 50;
        if (filters.user || filters.action) {
            pdf.setFontSize(11);
            pdf.setTextColor(...colors.warning);
            pdf.text('FILTROS APLICADOS:', 20, yPosition);
            yPosition += 5;

            pdf.setFontSize(9);
            pdf.setTextColor(...colors.dark);

            if (filters.user) {
                pdf.text(`• Usuario: ${filters.user}`, 25, yPosition);
                yPosition += 4;
            }

            if (filters.action) {
                const actionNames = {
                    'LOGIN': 'Inicio de Sesión',
                    'LOGOUT': 'Cierre de Sesión',
                    'CREATE_USER': 'Crear Usuario',
                    'UPDATE_USER': 'Actualizar Usuario',
                    'DELETE_USER': 'Eliminar Usuario',
                    'CREATE_PRODUCT': 'Crear Producto',
                    'UPDATE_PRODUCT': 'Actualizar Producto',
                    'DELETE_PRODUCT': 'Eliminar Producto',
                    'CREATE_ORDER': 'Crear Pedido',
                    'UPDATE_ORDER': 'Actualizar Pedido',
                    'DELETE_ORDER': 'Eliminar Pedido',
                    'VIEW_ORDERS': 'Ver Pedidos',
                    'EXPORT_REPORT': 'Exportar Reporte',
                    'CREATE_CATEGORY': 'Crear Categoría',
                    'UPDATE_CATEGORY': 'Actualizar Categoría',
                    'DELETE_CATEGORY': 'Eliminar Categoría'
                };
                const actionName = actionNames[filters.action] || filters.action;
                pdf.text(`• Acción: ${actionName}`, 25, yPosition);
                yPosition += 4;
            }
            yPosition += 5;
        }

        // Estadísticas del reporte
        pdf.setFontSize(10);
        pdf.setTextColor(...colors.success);
        pdf.text(`Total de registros: ${auditLogs.length}`, 20, yPosition);
        yPosition += 10;

        // Función para obtener color de acción
        const getActionColor = (action) => {
            switch (action) {
                case 'LOGIN': return colors.primary;
                case 'LOGOUT': return colors.secondary;
                case 'CREATE_USER':
                case 'CREATE_PRODUCT':
                case 'CREATE_ORDER':
                case 'CREATE_CATEGORY': return colors.success;
                case 'UPDATE_USER':
                case 'UPDATE_PRODUCT':
                case 'UPDATE_ORDER':
                case 'UPDATE_CATEGORY': return colors.warning;
                case 'DELETE_USER':
                case 'DELETE_PRODUCT':
                case 'DELETE_ORDER':
                case 'DELETE_CATEGORY': return colors.danger;
                case 'VIEW_ORDERS':
                case 'EXPORT_REPORT': return colors.primary;
                default: return colors.secondary;
            }
        };

        // Preparar datos para la tabla
        const tableData = auditLogs.map((log, index) => {
            const fecha = formatDateBolivia(log.fecha || log.timestamp);
            const accion = log.accion || log.action;
            const usuario = log.usuario || log.user?.email || 'Usuario desconocido';
            const ip = log.ip_address || 'N/A';

            // Simplificar detalles para PDF
            let detalles = 'N/A';
            if (log.details && typeof log.details === 'object') {
                const method = log.details.method || '';
                const statusCode = log.details.status_code || '';
                if (method && statusCode) {
                    detalles = `${method} (${statusCode})`;
                }
            }

            return [
                index + 1,
                usuario,
                accion,
                fecha,
                ip,
                detalles
            ];
        });

        // Configuración de la tabla
        const tableConfig = {
            startY: yPosition,
            head: [['#', 'Usuario', 'Acción', 'Fecha y Hora', 'IP', 'Detalles']],
            body: tableData,
            theme: 'grid',
            headStyles: {
                fillColor: colors.primary,
                textColor: [255, 255, 255],
                fontSize: 10,
                fontStyle: 'bold',
                halign: 'center'
            },
            bodyStyles: {
                fontSize: 8,
                cellPadding: 3
            },
            columnStyles: {
                0: { halign: 'center', cellWidth: 15 }, // #
                1: { halign: 'left', cellWidth: 60 },   // Usuario
                2: { halign: 'center', cellWidth: 45 }, // Acción
                3: { halign: 'center', cellWidth: 50 }, // Fecha
                4: { halign: 'center', cellWidth: 35 }, // IP
                5: { halign: 'left', cellWidth: 50 }    // Detalles
            },
            alternateRowStyles: {
                fillColor: colors.light
            },
            didParseCell: function(data) {
                // Colorear las acciones según su tipo
                if (data.column.index === 2 && data.section === 'body') {
                    const action = data.cell.raw;
                    const actionColor = getActionColor(action);
                    data.cell.styles.textColor = actionColor;
                    data.cell.styles.fontStyle = 'bold';
                }

                // Estilo especial para el número de fila
                if (data.column.index === 0 && data.section === 'body') {
                    data.cell.styles.fillColor = [248, 249, 250];
                    data.cell.styles.textColor = colors.secondary;
                }
            },
            margin: { left: 20, right: 20 }
        };

        // Generar la tabla
        autoTable(pdf, tableConfig);

        // FOOTER
        const finalY = pdf.lastAutoTable.finalY || yPosition + 50;

        // Línea separadora
        pdf.setDrawColor(...colors.secondary);
        pdf.line(20, finalY + 10, 277, finalY + 10);

        // Información del pie de página
        pdf.setFontSize(8);
        pdf.setTextColor(...colors.secondary);
        pdf.text('Generado automáticamente por el Sistema de Restaurante Pika', 20, finalY + 18);
        pdf.text(`Zona horaria: ${TIMEZONE_CONFIG.timezone} (${TIMEZONE_CONFIG.country})`, 20, finalY + 23);

        // Información de la página
        const pageCount = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            pdf.setPage(i);
            pdf.text(`Página ${i} de ${pageCount}`, 250, finalY + 18);
        }

        // Generar nombre del archivo
        const timestamp = getCurrentDateTimeBolivia().replace(/[/:\s,]/g, '-');
        let fileName = `Bitacora-${timestamp}.pdf`;

        if (filters.user || filters.action) {
            const filterParts = [];
            if (filters.user) filterParts.push(`Usuario-${filters.user.replace(/[^a-zA-Z0-9]/g, '')}`);
            if (filters.action) filterParts.push(`Accion-${filters.action}`);
            fileName = `Bitacora-${filterParts.join('-')}-${timestamp}.pdf`;
        }

        // Descargar el PDF
        pdf.save(fileName);

        console.log('PDF generado exitosamente:', fileName);
        return { success: true, fileName };

    } catch (error) {
        console.error('Error generando PDF:', error);
        throw new Error('Error al generar el archivo PDF: ' + error.message);
    }
};

/**
 * Exporta logs de auditoría con configuración específica
 * @param {Array} auditLogs - Logs a exportar
 * @param {Object} options - Opciones de exportación
 */
export const exportAuditLogsPDF = async (auditLogs, options = {}) => {
    const {
        userFilter = '',
        actionFilter = '',
        title = 'Bitácora del Sistema'
    } = options;

    const filters = {};
    if (userFilter) filters.user = userFilter;
    if (actionFilter) filters.action = actionFilter;

    return await generateAuditLogsPDF(auditLogs, filters);
};