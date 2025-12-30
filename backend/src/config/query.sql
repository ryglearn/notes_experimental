create database project_notes_initial;
use project_notes_initial; 

create table notes (
id int unsigned primary key auto_increment,
title varchar(100) not null,
description text,
createdAt timestamp default current_timestamp,
updatedAt timestamp on update current_timestamp
);

