package com.zentra.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String role;

    @Column(name = "manager_id")
    private Long managerId;
    private String email;

    @Column(name = "ph_no")
    private String phone;

    @Column(name = "loc")
    private String location;

    // getters & setters
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getRole() { return role; }
    public Long getManagerId() { return managerId;}
    public String getEmail() {return email;}
    public String getPhone() {return phone;}
    public String getLocation() {return location;}

    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setRole(String role) { this.role = role; }
    public void setManagerId(Long managerId) { this.managerId = managerId; }
    public void setEmail(String email) {this.email = email;}
    public void setPhone(String phone) {this.phone = phone;}
    public void setLocation(String location) {this.location = location;}
}
