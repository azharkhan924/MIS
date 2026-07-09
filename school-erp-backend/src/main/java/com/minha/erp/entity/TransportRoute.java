package com.minha.erp.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "transport_routes")
public class TransportRoute extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "route_no", nullable = false, unique = true, length = 30)
    private String routeNo;

    @Column(name = "driver_name", nullable = false, length = 100)
    private String driverName;

    @Column(name = "driver_phone", nullable = false, length = 20)
    private String driverPhone;

    @Column(nullable = false, length = 255)
    private String stops; // comma-separated stop list

    @Column(nullable = false, length = 20)
    private String status; // ACTIVE, INACTIVE

    protected TransportRoute() {
    }

    public TransportRoute(String routeNo, String driverName, String driverPhone, String stops, String status) {
        this.routeNo = routeNo;
        this.driverName = driverName;
        this.driverPhone = driverPhone;
        this.stops = stops;
        this.status = status;
    }

    public UUID getId() {
        return id;
    }

    public String getRouteNo() {
        return routeNo;
    }

    public void setRouteNo(String routeNo) {
        this.routeNo = routeNo;
    }

    public String getDriverName() {
        return driverName;
    }

    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }

    public String getDriverPhone() {
        return driverPhone;
    }

    public void setDriverPhone(String driverPhone) {
        this.driverPhone = driverPhone;
    }

    public String getStops() {
        return stops;
    }

    public void setStops(String stops) {
        this.stops = stops;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
