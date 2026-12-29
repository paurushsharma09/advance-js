import { ApolloServer } from 'apollo-server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { GraphQLError } from 'graphql';

//1. Data (kept in memory, so it resets on restart)
let employees = [
    {id:1, name:'Gaurav Singh', age:22, department:'ECE', salary:50000},
    {id:2, name:'Jane Smith', age:25, department:'Marketing', salary:60000}
];

let nextId = 3;

// 2. Schema Definition

const typeDefs = `#graphql
    type Employee {
        id: ID!
        name: String!
        department: String!
        salary: Int!
    }

    type Query {
        employees: [Employee!]
        employee(id: ID!): Employee
    }

    type Mutation {
        addEmployee(name: String!, department: String!, salary: Int!): Employee!
        updateEmployee(id: ID!, name: String, department: String, salary: Int): Employee
        deleteEmployee(id: ID!): Boolean!
    }
`;

function findIndex(id) {
    const index = employees.findIndex((e) => e.id == id);

    if (index === -1) {
        throw new GraphQLError(`No employee found with id ${id}`);
    }

    return index;
}

//3. Resolver Functions
const resolvers = {
    Query: {
        employees: () => employees,
        employee: (_, {id}) => employees.find((e) => e.id == id)
    },

    Mutation: {
        addEmployee: (_, args) => {
            const newEmployee = {
                id: String(nextId++), ...args
            };
            employees.push(newEmployee);
            return newEmployee;
        },

        updateEmployee: (_, {id, ...args}) => {
            const index = findIndex(id);
            //ignore fields sent as null, so required values are never wiped
            const clean = Object.fromEntries(Object.entries(args).filter(([_, value]) => value != null));
            employees[index] = {...employees[index], ...clean};
            return employees[index];
        }
    }
};
dleteEmployee: (_, {id}) => {
    employees.slice(findIndex(id), 1);
    return true;
}